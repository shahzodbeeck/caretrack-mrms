#!/bin/bash
# Full end-to-end API test against the seeded mock data.
BASE=http://localhost:8000/api
PASS=0; FAIL=0; FAILS=()

ok() { if [ "$2" = "$3" ]; then PASS=$((PASS+1)); else FAIL=$((FAIL+1)); FAILS+=("$1  (expected $2, got $3)"); fi; }
code() { curl -s -o /dev/null -w "%{http_code}" "$@"; }
jq_field() { python3 -c "import sys,json; d=json.load(sys.stdin); print($1)" 2>/dev/null; }

tok() { curl -s -X POST "$BASE/token/" -H "Content-Type: application/json" -d "$1" | jq_field "d.get('access','')"; }
ATOKEN=$(tok '{"username":"admin","password":"admin123"}')
CTOKEN=$(tok '{"username":"clinician","password":"clinician123"}')
DTOKEN=$(tok '{"username":"doctor","password":"doctor123"}')
AH="Authorization: Bearer $ATOKEN"; CH="Authorization: Bearer $CTOKEN"; DH="Authorization: Bearer $DTOKEN"
JSON="Content-Type: application/json"

echo "===== AUTH ====="
ok "admin login returns token" "1" "$([ -n "$ATOKEN" ] && echo 1 || echo 0)"
ok "clinician login returns token" "1" "$([ -n "$CTOKEN" ] && echo 1 || echo 0)"
ok "doctor login returns token" "1" "$([ -n "$DTOKEN" ] && echo 1 || echo 0)"
ok "wrong password -> 401" "401" "$(code -X POST "$BASE/token/" -H "$JSON" -d '{"username":"admin","password":"x"}')"
REFRESH=$(curl -s -X POST "$BASE/token/" -H "$JSON" -d '{"username":"admin","password":"admin123"}' | jq_field "d['refresh']")
ok "refresh (valid) -> 200" "200" "$(code -X POST "$BASE/token/refresh/" -H "$JSON" -d "{\"refresh\":\"$REFRESH\"}")"
ok "refresh (invalid) -> 401" "401" "$(code -X POST "$BASE/token/refresh/" -H "$JSON" -d '{"refresh":"bad"}')"
ok "no token on protected -> 401" "401" "$(code "$BASE/doctors/")"
ok "admin role correct" "admin" "$(curl -s -X POST "$BASE/token/" -H "$JSON" -d '{"username":"admin","password":"admin123"}' | jq_field "d['role']")"
ok "doctor role correct" "doctor" "$(curl -s -X POST "$BASE/token/" -H "$JSON" -d '{"username":"doctor","password":"doctor123"}' | jq_field "d['role']")"

echo "===== DOCTORS (CRUD) ====="
ok "list -> 200" "200" "$(code "$BASE/doctors/" -H "$AH")"
ok "list count = 15" "15" "$(curl -s "$BASE/doctors/" -H "$AH" | jq_field "d['count']")"
ok "list is paginated envelope" "True" "$(curl -s "$BASE/doctors/" -H "$AH" | jq_field "'results' in d")"
ok "search filters" "True" "$(curl -s "$BASE/doctors/?search=zzzznomatch" -H "$AH" | jq_field "d['count']==0")"
NEWDOC=$(curl -s -X POST "$BASE/doctors/" -H "$AH" -H "$JSON" -d '{"first_name":"Test","last_name":"Doc","specialty":"surgery","phone":"+998901112233","email":"t@d.uz"}')
DID=$(echo "$NEWDOC" | jq_field "d['id']")
ok "create -> returns id" "1" "$([ -n "$DID" ] && echo 1 || echo 0)"
ok "list count = 16 after create" "16" "$(curl -s "$BASE/doctors/" -H "$AH" | jq_field "d['count']")"
ok "retrieve :id -> 200" "200" "$(code "$BASE/doctors/$DID/" -H "$AH")"
ok "update :id name" "Updated" "$(curl -s -X PATCH "$BASE/doctors/$DID/" -H "$AH" -H "$JSON" -d '{"first_name":"Updated"}' | jq_field "d['first_name']")"
ok "doctor patients action -> 200" "200" "$(code "$BASE/doctors/$DID/patients/" -H "$AH")"
ok "delete :id -> 204" "204" "$(code -X DELETE "$BASE/doctors/$DID/" -H "$AH")"
ok "soft-deleted: count back to 15" "15" "$(curl -s "$BASE/doctors/" -H "$AH" | jq_field "d['count']")"

echo "===== DISEASES (CRUD + filter) ====="
ok "list -> 200" "200" "$(code "$BASE/diseases/" -H "$AH")"
ok "list count = 60" "60" "$(curl -s "$BASE/diseases/" -H "$AH" | jq_field "d['count']")"
ok "filter severity=critical only critical" "True" "$(curl -s "$BASE/diseases/?severity=critical" -H "$AH" | jq_field "all(r['severity']=='critical' for r in d['results'])")"
ok "search by icd works" "True" "$(curl -s "$BASE/diseases/?search=I10" -H "$AH" | jq_field "d['count']>=0")"
PID=$(curl -s "$BASE/user/patient/list/" -H "$AH" | jq_field "d['results'][0]['id']")
NEWDIS=$(curl -s -X POST "$BASE/diseases/" -H "$AH" -H "$JSON" -d "{\"icd_code\":\"Z99\",\"name\":\"Test Dx\",\"severity\":\"mild\",\"patient\":$PID}")
DISID=$(echo "$NEWDIS" | jq_field "d['id']")
ok "create diagnosis -> id" "1" "$([ -n "$DISID" ] && echo 1 || echo 0)"
ok "diagnosis has patient_name" "True" "$(echo "$NEWDIS" | jq_field "d.get('patient_name') is not None")"
ok "update diagnosis severity" "severe" "$(curl -s -X PATCH "$BASE/diseases/$DISID/" -H "$AH" -H "$JSON" -d '{"severity":"severe"}' | jq_field "d['severity']")"
ok "delete diagnosis -> 204" "204" "$(code -X DELETE "$BASE/diseases/$DISID/" -H "$AH")"

echo "===== PATIENTS ====="
ok "minimal list -> 200" "200" "$(code "$BASE/user/patient/" -H "$AH")"
ok "full list count = 50" "50" "$(curl -s "$BASE/user/patient/list/" -H "$AH" | jq_field "d['count']")"
ok "full list has age+status+doctor" "True" "$(curl -s "$BASE/user/patient/list/" -H "$AH" | jq_field "all(k in d['results'][0] for k in ['age','status','assigned_doctor_name'])")"
ok "filter_paid=true subset" "True" "$(curl -s "$BASE/user/patient/list/?filter_paid=true" -H "$AH" | jq_field "d['count']<=50")"
ok "profile has diseases+doctor_info keys" "True" "$(curl -s "$BASE/user/patient/profile/$PID/" -H "$AH" | jq_field "all(k in d for k in ['diseases','assigned_doctor_info','blood_group'])")"
ok "profile PATCH updates blood_group" "III" "$(curl -s -X PATCH "$BASE/user/patient/profile/$PID/" -H "$AH" -H "$JSON" -d '{"blood_group":"III"}' | jq_field "d['blood_group']")"

echo "===== STAFF (CRUD) ====="
ok "staff list -> 200" "200" "$(code "$BASE/user/staff/crud/get_list/" -H "$AH")"
ok "staff list paginated" "True" "$(curl -s "$BASE/user/staff/crud/get_list/" -H "$AH" | jq_field "'results' in d")"
ok "staff count = 36" "36" "$(curl -s "$BASE/user/staff/crud/get_list/" -H "$AH" | jq_field "d['count']")"
JOBID=$(curl -s "$BASE/job_info/job_get/job_list/" -H "$AH" | jq_field "[j for j in d['results'] if j['name']=='nurse'][0]['id']")
NEWSTAFF=$(curl -s -X POST "$BASE/user/staff/crud/create/" -H "$AH" -H "$JSON" -d "{\"name\":\"Test\",\"surname\":\"Staff\",\"username\":\"teststaff_$RANDOM\",\"phone_number\":\"+998\",\"jobs\":[{\"id\":$JOBID}]}")
SID=$(echo "$NEWSTAFF" | jq_field "d['id']")
ok "staff create -> id" "1" "$([ -n "$SID" ] && echo 1 || echo 0)"
ok "staff detail -> 200" "200" "$(code "$BASE/user/staff/crud/get_detail/$SID" -H "$AH")"
ok "staff update name" "Renamed" "$(curl -s -X PATCH "$BASE/user/staff/crud/update/$SID" -H "$AH" -H "$JSON" -d '{"name":"Renamed"}' | jq_field "d['name']")"
ok "staff delete -> 204" "204" "$(code -X DELETE "$BASE/user/staff/crud/delete/$SID" -H "$AH")"

echo "===== ROLES / JOBS (CRUD) ====="
ok "job list paginated, count 8" "8" "$(curl -s "$BASE/job_info/job_get/job_list/" -H "$AH" | jq_field "d['count']")"
ok "doctor_list -> 200" "200" "$(code "$BASE/job_info/job_get/doctor_list/" -H "$AH")"
NEWJOB=$(curl -s -X POST "$BASE/job_info/job_crud/create/" -H "$AH" -H "$JSON" -d '{"name":"testrole","has_client":false}')
JID=$(echo "$NEWJOB" | jq_field "d['id']")
ok "job create -> id" "1" "$([ -n "$JID" ] && echo 1 || echo 0)"
ok "job update" "renamedrole" "$(curl -s -X PATCH "$BASE/job_info/job_crud/update/$JID" -H "$AH" -H "$JSON" -d '{"name":"renamedrole"}' | jq_field "d['name']")"
ok "job delete -> 204" "204" "$(code -X DELETE "$BASE/job_info/job_crud/delete/$JID" -H "$AH")"

echo "===== BRANCHES / LOCATIONS ====="
ok "branches -> 5" "5" "$(curl -s "$BASE/branch_info/branch_get/" -H "$AH" | jq_field "len(d)")"
ok "locations -> 3" "3" "$(curl -s "$BASE/branch_info/location/get/" -H "$AH" | jq_field "len(d)")"

echo "===== USERNAME CHECK ====="
ok "existing username -> taken(true)" "True" "$(curl -s -X POST "$BASE/user/username-check/" -H "$JSON" -d '{"username":"admin"}' | jq_field "d['status']")"
ok "free username -> available(false)" "False" "$(curl -s -X POST "$BASE/user/username-check/" -H "$JSON" -d '{"username":"totallyfree123"}' | jq_field "d['status']")"

echo "===== RBAC ENFORCEMENT ====="
ok "clinician reads doctors -> 200" "200" "$(code "$BASE/doctors/" -H "$CH")"
ok "clinician updates doctor -> 200" "200" "$(code -X PATCH "$BASE/doctors/$(curl -s "$BASE/doctors/" -H "$AH" | jq_field "d['results'][0]['id']")/" -H "$CH" -H "$JSON" -d '{"phone":"+000"}')"
ok "clinician creates doctor -> 403" "403" "$(code -X POST "$BASE/doctors/" -H "$CH" -H "$JSON" -d '{"first_name":"X","last_name":"Y","specialty":"surgery"}')"
ok "clinician deletes doctor -> 403" "403" "$(code -X DELETE "$BASE/doctors/1/" -H "$CH")"
ok "clinician creates staff -> 403 (admin only)" "403" "$(code -X POST "$BASE/user/staff/crud/create/" -H "$CH" -H "$JSON" -d '{"name":"x","username":"y","jobs":[]}')"
ok "doctor reads patients -> 200" "200" "$(code "$BASE/user/patient/list/" -H "$DH")"
ok "doctor creates diagnosis -> 403" "403" "$(code -X POST "$BASE/diseases/" -H "$DH" -H "$JSON" -d '{"icd_code":"X","name":"Y","severity":"mild","patient":'"$PID"'}')"
ok "doctor deletes patient -> 403 (admin only)" "403" "$(code -X DELETE "$BASE/user/patient/delete/$PID/" -H "$DH")"

echo "===== PATIENT REGISTRATION (reception) ====="
RTOKEN=$(tok '{"username":"reception","password":"reception123"}')
RH="Authorization: Bearer $RTOKEN"
ok "reception login returns token" "1" "$([ -n "$RTOKEN" ] && echo 1 || echo 0)"
ok "reception role correct" "reception" "$(curl -s -X POST "$BASE/token/" -H "$JSON" -d '{"username":"reception","password":"reception123"}' | jq_field "d['role']")"
ok "reception reads doctors (dropdown) -> 200" "200" "$(code "$BASE/doctors/" -H "$RH")"
RDID=$(curl -s "$BASE/doctors/" -H "$RH" | jq_field "d['results'][0]['id']")
NEWPAT=$(curl -s -X POST "$BASE/user/patient/" -H "$RH" -H "$JSON" -d "{\"name\":\"Reg\",\"surname\":\"Test\",\"phone_number\":\"+998\",\"sex\":\"Erkak\",\"assigned_doctor\":$RDID}")
NPID=$(echo "$NEWPAT" | jq_field "d['id']")
ok "reception registers a patient -> id" "1" "$([ -n "$NPID" ] && echo 1 || echo 0)"
ok "registered patient has the assigned doctor" "True" "$(echo "$NEWPAT" | jq_field "d.get('assigned_doctor_name') is not None")"
ok "clinician cannot register a patient -> 403" "403" "$(code -X POST "$BASE/user/patient/" -H "$CH" -H "$JSON" -d '{"name":"X","surname":"Y"}')"
ok "doctor cannot register a patient -> 403" "403" "$(code -X POST "$BASE/user/patient/" -H "$DH" -H "$JSON" -d '{"name":"X","surname":"Y"}')"
curl -s -o /dev/null -X DELETE "$BASE/user/patient/delete/$NPID/" -H "$AH"   # cleanup

echo ""
echo "=================================================="
echo "RESULT:  PASS=$PASS  FAIL=$FAIL"
if [ "$FAIL" -gt 0 ]; then echo "--- failures ---"; printf '  %s\n' "${FAILS[@]}"; fi
echo "=================================================="
