cd /home/user/Platforma-Mathimatikon/frontend; S=/tmp/claude-0/s/230882255545/scratchpad
python3 $S/fig47.py; python3 ../backend/export_static_content.py >/dev/null; python3 $S/full47.py; python3 $S/dump47.py | grep changed
(CI=true timeout 400 npx craco test --watchAll=false $1 > $S/t/full.txt 2>&1; grep -aE '^  ● |^Tests:|^Test Suites:|rror: |Expected|Received' $S/t/full.txt | grep -v Console | cut -c1-300) &
(PUBLIC_URL=/platforma npm run build 2>&1 | grep -iE "compiled|error|warn|line ") & wait
cd $S; node fs11.js; (cd s49 && timeout 60 node ../boards14.js && python3 ../b14.py) &
timeout 100 node shots49.js s49 | grep -vE '"katex":0,"over":0,"dollar":\[\]'; wait
cd s49 && python3 ../compose.py 4300 4300 >/dev/null; python3 ../pics.py
