
import os, json, uuid, pathlib, time, random, base64
from datetime import datetime, timedelta
from typing import Optional, Annotated, List
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from pydantic import BaseModel
from sqlmodel import SQLModel, create_engine, Field, Session, select

load_dotenv()
APP_NAME = os.getenv("APP_NAME","Instant VM")
DEFAULT_REGION = os.getenv("DEFAULT_REGION","eu-central-1")
APP_STORE_BASE_URL = os.getenv("APP_STORE_BASE_URL","http://localhost:8010/app-store")
SPEND_CAP_USD = float(os.getenv("SPEND_CAP_USD","200"))
AUTH_MODE = os.getenv("AUTH_MODE","passthrough")    # passthrough | jwt
JWT_SECRET = os.getenv("JWT_SECRET","secret")
JWT_EXPIRES_MIN = int(os.getenv("JWT_EXPIRES_MIN","720"))
DB_URL = os.getenv("DB_URL","sqlite:///./ivm.db")
AWS_MODE = os.getenv("AWS_MODE","mock")  # mock | direct
AWS_REGION = os.getenv("AWS_REGION", DEFAULT_REGION)
AWS_VPC_ID = os.getenv("AWS_VPC_ID")
AWS_SUBNET_ID = os.getenv("AWS_SUBNET_ID")
AWS_SG_IDS = [s.strip() for s in os.getenv("AWS_SG_IDS","").split(",") if s.strip()]
AWS_KEY_NAME = os.getenv("AWS_KEY_NAME")
AWS_IAM_INSTANCE_PROFILE = os.getenv("AWS_IAM_INSTANCE_PROFILE", None)
AMI_UBUNTU = os.getenv("AMI_UBUNTU")
AMI_WINDOWS = os.getenv("AMI_WINDOWS")
S3_APP_STORE_BUCKET = os.getenv("S3_APP_STORE_BUCKET")
S3_LOG_BUCKET = os.getenv("S3_LOG_BUCKET")

engine = create_engine(DB_URL, echo=False)

app = FastAPI(title=f"{APP_NAME} IVM API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

class VM(SQLModel, table=True):
    id: str = Field(primary_key=True, default_factory=lambda: str(uuid.uuid4()))
    name: str
    owner_id: str
    cloud_region: str
    os: str
    size: str
    instance_type: str
    storage_gb: int
    public_ip: bool = True
    status: str = "creating"
    public_ip_addr: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    logs_url: Optional[str] = None

class Job(SQLModel, table=True):
    id: str = Field(primary_key=True, default_factory=lambda: str(uuid.uuid4()))
    vm_id: str
    kind: str
    payload: str
    status: str = "queued"
    error: Optional[str] = None

SQLModel.metadata.create_all(engine)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def get_current_user(request: Request, token: Annotated[str, Depends(oauth2_scheme)] = None) -> str:
    if AUTH_MODE == "passthrough":
        return request.headers.get("X-User-Id") or "external-user"
    try:
        data = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        return data.get("sub") or "jwt-user"
    except Exception:
        return "external-user"

PRICING = {
    "ec2": {
        "starter": {"instance_type":"t3.large","usd_per_hour":0.0832},
        "team": {"instance_type":"m6i.large","usd_per_hour":0.096},
        "power": {"instance_type":"m6i.2xlarge","usd_per_hour":0.384}
    },
    "ebs_gb_per_month": 0.08,
    "public_ip_per_hour": 0.005
}

def UBUNTU_USERDATA(username, temp_pwd, apps, allow_internet): 
    return "#cloud-config\n" + f"""
users:
  - name: {username}
    sudo: ALL=(ALL) NOPASSWD:ALL
    shell: /bin/bash
    lock_passwd: false
    ssh_authorized_keys: []
chpasswd:
  expire: true
  list: |
    {username}:{temp_pwd}
package_update: true
package_upgrade: true
write_files:
  - path: /etc/ivm_internet.flag
    content: "{str(allow_internet).lower()}"
runcmd:
  - apt-get install -y unzip curl jq
  - echo 'Apps to install: {",".join(apps)}' | tee -a /var/log/ivm.log
"""

def WINDOWS_USERDATA(username, temp_pwd, allow_internet):
    return f"""<powershell>
$vmUser = "{username}"
$pwd = ConvertTo-SecureString "{temp_pwd}" -AsPlainText -Force
New-LocalUser -Name $vmUser -Password $pwd -PasswordNeverExpires:$false
Add-LocalGroupMember -Group Administrators -Member $vmUser
wmic useraccount where name='$vmUser' set PasswordExpires=true | Out-Null
Set-Content -Path "C:\\ivm_internet.flag" -Value "{str(allow_internet).lower()}"
</powershell>
"""

def _launch_ec2(vm: VM, apps: List[str], allow_internet: bool):
    import boto3
    ec2 = boto3.client("ec2", region_name=AWS_REGION)
    username = "admin" if vm.os.startswith("windows") else "ubuntu"
    temp_pwd = base64.urlsafe_b64encode(os.urandom(6)).decode().strip("=")
    user_data = WINDOWS_USERDATA(username, temp_pwd, allow_internet) if vm.os.startswith("windows") else UBUNTU_USERDATA(username, temp_pwd, apps, allow_internet)
    ami = AMI_WINDOWS if vm.os.startswith("windows") else AMI_UBUNTU
    params = dict(ImageId=ami, InstanceType=vm.instance_type, KeyName=AWS_KEY_NAME, MinCount=1, MaxCount=1,
                  NetworkInterfaces=[{"AssociatePublicIpAddress": vm.public_ip, "DeviceIndex": 0, "SubnetId": AWS_SUBNET_ID, "Groups": AWS_SG_IDS}],
                  UserData=user_data, BlockDeviceMappings=[{"DeviceName": "/dev/xvda", "Ebs": {"VolumeSize": vm.storage_gb, "VolumeType":"gp3"}}],
                  TagSpecifications=[{"ResourceType":"instance","Tags":[{"Key":"Name","Value":vm.name}]}])
    if AWS_IAM_INSTANCE_PROFILE: params["IamInstanceProfile"]={"Name":AWS_IAM_INSTANCE_PROFILE}
    r = ec2.run_instances(**params)
    inst_id = r["Instances"][0]["InstanceId"]
    waiter = ec2.get_waiter("instance_running"); waiter.wait(InstanceIds=[inst_id])
    desc = ec2.describe_instances(InstanceIds=[inst_id])["Reservations"][0]["Instances"][0]
    ip = desc.get("PublicIpAddress")
    return inst_id, ip

class CreateVM(BaseModel):
    name: str
    cloud_region: str = DEFAULT_REGION
    os: str
    size: str
    storage_gb: int
    public_ip: bool = True
    security_profile: str = "desktop"
    apps: List[str] = []
    internet_install_allowed: bool = False

@app.get("/vms")
def list_vms(user_id: str = Depends(get_current_user)):
    with Session(engine) as s:
        vms = s.exec(select(VM).where(VM.owner_id==user_id)).all()
        return {"items":[v.model_dump() for v in vms]}

def _provision_worker(vm_id: str, body: dict):
    with Session(engine) as s:
        vm = s.get(VM, vm_id)
        if not vm: return
        try:
            if AWS_MODE == "direct":
                inst_id, ip = _launch_ec2(vm, body.get("apps",[]), body.get("internet_install_allowed", False))
                vm.public_ip_addr = ip or vm.public_ip_addr
                vm.logs_url = f"aws:ec2:{inst_id}"
            else:
                time.sleep(1.0)
                vm.public_ip_addr = f"44.118.{random.randint(80,110)}.{random.randint(2,250)}"
            vm.status = "running"; s.add(vm); s.commit()
        except Exception as e:
            vm.status = "error"; s.add(vm); s.commit()
            raise

@app.post("/vms", status_code=202)
def create_vm(body: CreateVM, tasks: BackgroundTasks, user_id: str = Depends(get_current_user)):
    inst_type = PRICING["ec2"][body.size]["instance_type"]
    hourly = PRICING["ec2"][body.size]["usd_per_hour"]
    monthly = hourly * 730
    if monthly > SPEND_CAP_USD:
        raise HTTPException(400, f"Plan exceeds spend cap (${SPEND_CAP_USD}). Chosen size monthly: ${monthly:.2f}")
    with Session(engine) as s:
        vm = VM(name=body.name or f"vm-{str(uuid.uuid4())[:6]}", owner_id=user_id, cloud_region=body.cloud_region or DEFAULT_REGION,
                os=body.os, size=body.size, instance_type=inst_type, storage_gb=body.storage_gb, public_ip=body.public_ip, status="creating")
        s.add(vm); s.commit(); s.refresh(vm)
        job = Job(vm_id=vm.id, kind="create", payload=json.dumps(body.model_dump()))
        s.add(job); s.commit()
        tasks.add_task(_provision_worker, vm.id, body.model_dump())
        return {"vm_id": vm.id, "job_id": job.id}

@app.post("/vms/{vm_id}/start")
def start_vm(vm_id: str, user_id: str = Depends(get_current_user)):
    with Session(engine) as s:
        vm = s.get(VM, vm_id)
        if not vm or vm.owner_id != user_id: raise HTTPException(404, "VM not found")
        vm.status = "running"; s.add(vm); s.commit(); return {"ok":True}

@app.post("/vms/{vm_id}/stop")
def stop_vm(vm_id: str, user_id: str = Depends(get_current_user)):
    with Session(engine) as s:
        vm = s.get(VM, vm_id)
        if not vm or vm.owner_id != user_id: raise HTTPException(404, "VM not found")
        vm.status = "stopped"; s.add(vm); s.commit(); return {"ok":True}

@app.post("/vms/{vm_id}/restart")
def restart_vm(vm_id: str, user_id: str = Depends(get_current_user)):
    with Session(engine) as s:
        vm = s.get(VM, vm_id)
        if not vm or vm.owner_id != user_id: raise HTTPException(404, "VM not found")
        vm.status = "running"; s.add(vm); s.commit(); return {"ok":True}

class ChatReq(BaseModel): text:str
@app.post("/chat/plan")
def chat_plan(req: ChatReq, user_id: str = Depends(get_current_user)):
    t = req.text.lower()
    is_accounting = any(k in t for k in ["account","odoo","erp"])
    apps = ["odoo","libreoffice"] if is_accounting else ["gnucash"]
    size = "team" if is_accounting else "starter"
    inst = PRICING["ec2"][size]["instance_type"]
    hourly = PRICING["ec2"][size]["usd_per_hour"]
    plan = {"os":"ubuntu-22.04","instance_type":inst,"storage_gb":100 if is_accounting else 50,"security":"desktop",
            "apps":apps,"region":DEFAULT_REGION,"hourly_usd":hourly,"monthly_usd": round(hourly*730,2),
            "app_store_base": APP_STORE_BASE_URL, "spend_cap": SPEND_CAP_USD}
    if plan["monthly_usd"] > SPEND_CAP_USD: plan["note"]="Plan exceeds cap; consider 'starter'."
    return plan

class AcceptReq(BaseModel): plan: dict
@app.post("/chat/accept", status_code=202)
def chat_accept(req: AcceptReq, tasks: BackgroundTasks, user_id: str = Depends(get_current_user)):
    size = "team" if req.plan.get("instance_type","").startswith("m6i") else "starter"
    body = CreateVM(name=req.plan.get("name","acct-workplace"),
                    cloud_region=req.plan.get("region", DEFAULT_REGION),
                    os=req.plan.get("os","ubuntu-22.04"),
                    size=size, storage_gb=req.plan.get("storage_gb",100),
                    public_ip=True, security_profile="desktop", apps=req.plan.get("apps",[]),
                    internet_install_allowed=True)
    return create_vm(body, tasks, user_id)

@app.get("/app-store")
def app_store_index():
    idx = (pathlib.Path(__file__).parent / "app-store" / "index.json").read_text()
    return json.loads(idx)

@app.get("/app-store/{app_id}")
def app_store_manifest(app_id: str):
    p = pathlib.Path(__file__).parent / "app-store" / "manifests" / f"{app_id}.json"
    if not p.exists(): raise HTTPException(404,"Not found")
    return json.loads(p.read_text())

@app.get("/env")
def read_env():
    return {"DEFAULT_REGION": DEFAULT_REGION, "APP_STORE_BASE_URL": APP_STORE_BASE_URL, "SPEND_CAP_USD": SPEND_CAP_USD, "AWS_MODE": AWS_MODE, "AUTH_MODE": AUTH_MODE}
