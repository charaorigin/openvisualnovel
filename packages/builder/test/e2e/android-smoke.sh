set -euo pipefail
package=$(node -p "require('./openvn.build.json').product.id")
adb install "$OUTPUT"/android/*-debug.apk
adb shell svc wifi disable
adb shell svc data disable
adb shell am start -W -n "$package/com.example.openvndemo.MainActivity"
sleep 10
adb shell pidof "$package"
