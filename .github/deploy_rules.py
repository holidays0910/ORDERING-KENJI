import json,os,sys,urllib.request,google.auth,google.auth.transport.requests
from google.oauth2 import service_account
P=os.environ["PROJECT_ID"]
c=service_account.Credentials.from_service_account_file(os.environ["GOOGLE_APPLICATION_CREDENTIALS"],scopes=["https://www.googleapis.com/auth/cloud-platform"])
c.refresh(google.auth.transport.requests.Request())
def call(m,u,b=None):
    r=urllib.request.Request("https://firebaserules.googleapis.com/v1/"+u,data=json.dumps(b).encode() if b is not None else None,method=m,headers={"Authorization":"Bearer "+c.token,"Content-Type":"application/json"})
    try:
        with urllib.request.urlopen(r,timeout=120) as x: return x.status,json.load(x)
    except urllib.error.HTTPError as e: return e.code,e.read().decode()[:600]
src=open("firestore.rules").read()
s,r=call("POST","projects/%s/rulesets"%P,{"source":{"files":[{"name":"firestore.rules","content":src}]}})
print("ruleset",s,r if s!=200 else r["name"])
if s!=200: sys.exit(1)
rs=r["name"]
n="projects/%s/releases/cloud.firestore"%P
s,r=call("PATCH",n,{"release":{"name":n,"rulesetName":rs}})
print("patch",s,str(r)[:300])
if s==404:
    s,r=call("POST","projects/%s/releases"%P,{"name":n,"rulesetName":rs})
sys.exit(0 if s==200 else 1)
