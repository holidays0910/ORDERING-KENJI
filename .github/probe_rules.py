import json,os,time,re,urllib.request,google.auth.transport.requests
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
    print(label,len(src),st,body,round(time.time()-t0,1),"s",flush=True)
L=open("firestore.rules").read().split("\n")
d=0;cuts=[]
for i,l in enumerate(L):
    s=re.sub(r"'[^']*'","",l)
    d+=s.count("{")-s.count("}")
    if d==2 and i>3: cuts.append(i)
fi=[i for i,l in enumerate(L) if l.startswith("match /") and not l.startswith("match /databases")]
fn_end=[i for i in cuts if i<(fi[0] if fi else 9e9)]
print("cuts",len(cuts),"first match line",fi[:1])
base=fn_end[-1] if fn_end else 3
t("functions-only",  "\n".join(L[:base+1])+"\n}}")
n=len(cuts)
for k in (0.1,0.25,0.5,0.75):
    i=cuts[int(n*k)]
    t("prefix%d%%"%int(k*100),"\n".join(L[:i+1])+"\n}}")
