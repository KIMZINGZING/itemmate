Unicode true
!include "MUI2.nsh"
Name "아이템메이트"
OutFile "../dist/ItemMate-Setup.exe"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\ItemMate"
SetCompressor /SOLID lzma
SetCompressorDictSize 64
BrandingText " "
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define UK "Software\Microsoft\Windows\CurrentVersion\Uninstall\ItemMate"
!define MUI_FINISHPAGE_TITLE "설치가 끝났어요"
!define MUI_FINISHPAGE_TEXT "바탕화면의 '아이템메이트' 아이콘으로 언제든 열 수 있어요."
!define MUI_FINISHPAGE_RUN "$INSTDIR\ItemMate.exe"
!define MUI_FINISHPAGE_RUN_TEXT "지금 실행하기"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Korean"
VIProductVersion "1.2.0.0"
VIAddVersionKey /LANG=${LANG_KOREAN} "ProductName" "아이템메이트"
VIAddVersionKey /LANG=${LANG_KOREAN} "FileDescription" "아이템메이트 설치"
VIAddVersionKey /LANG=${LANG_KOREAN} "FileVersion" "1.2.0"
VIAddVersionKey /LANG=${LANG_KOREAN} "LegalCopyright" " "
Section
  nsExec::Exec 'taskkill /F /IM ItemMate.exe'
  Pop $0
  Sleep 500
  SetOutPath "$INSTDIR"
  File /r "../dist/win-unpacked/*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$DESKTOP\아이템메이트.lnk" "$INSTDIR\ItemMate.exe"
  CreateShortcut "$SMPROGRAMS\아이템메이트.lnk" "$INSTDIR\ItemMate.exe"
  WriteRegStr HKCU "${UK}" "DisplayName" "아이템메이트"
  WriteRegStr HKCU "${UK}" "DisplayIcon" "$INSTDIR\ItemMate.exe"
  WriteRegStr HKCU "${UK}" "DisplayVersion" "1.2.0"
  WriteRegStr HKCU "${UK}" "Publisher" "ItemMate"
  WriteRegStr HKCU "${UK}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UK}" "NoModify" 1
  WriteRegDWORD HKCU "${UK}" "NoRepair" 1
SectionEnd
Section "Uninstall"
  nsExec::Exec 'taskkill /F /IM ItemMate.exe'
  Pop $0
  Sleep 500
  Delete "$DESKTOP\아이템메이트.lnk"
  Delete "$SMPROGRAMS\아이템메이트.lnk"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "kr.itemmate.app"
  DeleteRegKey HKCU "${UK}"
  RMDir /r "$LOCALAPPDATA\Programs\ItemMate"
  RMDir /r "$APPDATA\ItemMate"
SectionEnd
