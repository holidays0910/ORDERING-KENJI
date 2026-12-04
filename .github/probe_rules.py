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
        with urllib.request.urlopen(r,timeout=120) as x: st=x.status
    except urllib.error.HTTPError as e: st=e.code
    print("RES",label,len(src),st,round(time.time()-t0,2),"s",flush=True)
    return st,time.time()-t0
L=open("firestore.rules").read().split("\n")
fns=[];i=0
while i<len(L):
    m=re.match(r"function (\w+)\(([^)]*)\) \{",L[i])
    if m:
        d=0;j=i
        while True:
            s=re.sub(r"'[^']*'","",L[j]);d+=s.count("{")-s.count("}")
            if d==0:break
            j+=1
        fns.append((m.group(1),m.group(2),i,j));i=j+1
    else:i+=1
dep=0;cuts=[]
for k,l in enumerate(L):
    s=re.sub(r"'[^']*'","",l);dep+=s.count("{")-s.count("}")
    if dep==2 and k>3:cuts.append(k)
cut=cuts[int(len(cuts)*0.5)]
def build(stub=None):
    out=[];k=0
    fmap={f[2]:f for f in fns}
    while k<=cut:
        if k in fmap and stub and fmap[k][0] in stub:
            n,a,s,e=fmap[k]
            out.append("function %s(%s) { return %s; }"%(n,a,stub[n]));k=e+1
        else:out.append(L[k]);k+=1
    return "\n".join(out)+"\n}}"
t("base50",build())
cnt={n:len(re.findall(r"\b"+n+r"\(",open("firestore.rules").read())) for n,_,_,_ in fns}
top=sorted(cnt,key=lambda n:-cnt[n])[:14]
print("RES top",[(n,cnt[n]) for n in top])
for n in top:
    a=[f for f in fns if f[0]==n][0][1]
    tp="true"
    t("stub "+n,build({n:tp}))
