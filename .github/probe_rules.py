import json,os,time,urllib.request,google.auth.transport.requests
from google.oauth2 import service_account
P=os.environ["PROJECT_ID"]
c=service_account.Credentials.from_service_account_file(os.environ["GOOGLE_APPLICATION_CREDENTIALS"],scopes=["https://www.googleapis.com/auth/cloud-platform"])
c.refresh(google.auth.transport.requests.Request())
def t(label,src):
    b={"source":{"files":[{"name":"firestore.rules","content":src}]}}
    r=urllib.request.Request("https://firebaserules.googleapis.com/v1/projects/%s:test"%P,data=json.dumps(b).encode(),method="POST",headers={"Authorization":"Bearer "+c.token,"Content-Type":"application/json"})
    t0=time.time()
    try:
        with urllib.request.urlopen(r,timeout=120) as x: st=x.status;body=x.read().decode()[:150]
    except urllib.error.HTTPError as e: st=e.code;body=e.read().decode()[:150].replace("\n"," ")
    print("RES",label,len(src),st,round(time.time()-t0,1),"s",flush=True)
t("full",open("firestore.rules").read())
