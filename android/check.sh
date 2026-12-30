#!/bin/bash
# Installs the app on the emulator, runs its self-test and takes a screenshot
mkdir -p check
adb install -r piano-check.apk || exit 1
P=io.github.fke1023star.pianocheck
adb shell pm grant $P android.permission.RECORD_AUDIO
adb logcat -c
adb shell am start -W -n $P/.MainActivity --ez selftest true
for i in $(seq 1 60); do sleep 4; adb logcat -d -s PianoCheck:I AndroidRuntime:E > check/log.txt; grep -q "SELFTEST done" check/log.txt && break; done
adb exec-out screencap -p > check/screen.png
cat check/log.txt
grep -q "piano-check ready 632" check/log.txt && grep -q "SELFTEST mic ok" check/log.txt && grep -q "SELFTEST piece mary" check/log.txt
