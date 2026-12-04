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
        with urllib.request.urlopen(r,timeout=120) as x: print(label,len(src),x.status,x.read().decode()[:300],round(time.time()-t0,1),"s")
    except urllib.error.HTTPError as e: print(label,len(src),e.code,e.read().decode()[:300],round(time.time()-t0,1),"s")
t("tiny","rules_version = '2';\nservice cloud.firestore { match /databases/{d}/documents { match /{x=**} { allow read, write: if false; } } }")
t("full",open("firestore.rules").read())
