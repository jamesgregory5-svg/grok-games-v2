import re
p='firestore.rules'
s=open(p).read()
fn = '''
    // v2.4.145: Premium entitlement mirror (written only by James's admin account). Used to gate Messages.
    function isPremiumUser() {
      return isAdmin() || (signedIn()
        && exists(/databases/$(database)/documents/premium/$(request.auth.uid))
        && get(/databases/$(database)/documents/premium/$(request.auth.uid)).data.active == true);
    }
'''
anchor = "    function noPasswordFields(data) {"
assert s.count(anchor)==1
s = s.replace(anchor, fn + "\n" + anchor)

start = s.index("    match /conversations/{cid} {")
end = s.index("    // Active shared slot", start)
block = s[start:end]
lines = block.split("\n")
out=[]
n=0
for ln in lines:
    m = re.match(r"^(\s*allow (?:get|list|create|update|read)[^:]*: if )(.*)$", ln)
    if m and "isBoss()" not in m.group(2):
        ln = m.group(1) + "isPremiumUser() && (" + m.group(2) + ")"
        n+=1
    elif m and "isBoss()" in m.group(2) and ("allow get" in ln or "allow list" in ln or "allow read" in ln):
        ln = m.group(1) + "isBoss() || (isPremiumUser() && (" + m.group(2).replace("isBoss() || ", "", 1) + "))"
        n+=1
    out.append(ln)
block="\n".join(out)
s = s[:start] + block + s[end:]
coll = '''
    // v2.4.145: Premium mirror. Only James G (admin UID) can grant or revoke.
    match /premium/{uid} {
      allow read: if signedIn();
      allow write: if isAdmin()
        && request.resource.data.keys().hasOnly(["active", "at", "by"])
        && request.resource.data.active is bool;
      allow delete: if isAdmin();
    }
'''
idx = s.rstrip().rfind("}")
# insert before last closing of documents and service
# find the end: last two braces
tail_idx = s.rindex("}")
tail_idx2 = s.rindex("}", 0, tail_idx)
s = s[:tail_idx2] + coll + s[tail_idx2:]
open(p,'w').write(s)
print("gated", n)
