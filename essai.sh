ID=$(cat id.txt); I="v/bin/idb --companion-path $(command -v idb_companion || echo /opt/homebrew/bin/idb_companion)"; J=res/journal.txt
photo(){ xcrun simctl io $ID screenshot res/$1.png >/dev/null 2>&1; sips -Z 1000 res/$1.png >/dev/null; }
tap(){ $I ui tap --udid $ID $1 $2 2>&1 | tail -1 >>$J; }
sw(){ $I ui swipe --udid $ID --duration 0.25 $1 $2 $3 $4 2>&1 | tail -1 >>$J; }
for x in "initiation #ab/01-la-revelation.html" "cours #c/01-la-revelation.html" "essai #c/essais-03.html"; do
 set -- $x; n=$1; xcrun simctl openurl $ID "https://lumenveritatis.net/etude?m=$n$2"; sleep 14; photo $n-0
 sw 200 650 200 250; sleep 1; sw 200 650 200 250; sleep 2; photo $n-1-defile
 tap 342 87; sleep 2; photo $n-2-ouvert
 sw 150 600 150 250; sleep 1.5; photo $n-3-liste
 sw 150 250 150 700; sleep 1; sw 150 250 150 700; sleep 2; photo $n-4-remonte
 tap 392 450; sleep 1.5; tap 26 88; sleep 2; photo $n-5-chevron
 tap 200 72; sleep 1.5; photo $n-6-ressort
done
