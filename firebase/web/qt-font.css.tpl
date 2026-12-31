/* Littleones QT official font: Pretendard Variable (self-hosted, OFL-1.1). Single place for font + type scale. */
/*FACES*/
:root{
  --qt-font:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;
  --display:var(--qt-font);--body:var(--qt-font);
  --fs-page:26px;--fw-page:700;
  --fs-section:22px;--fw-section:700;
  --fs-child:19px;--fw-child:600;
  --fs-verse:19px;--fw-verse:500;--lh-verse:1.75;
  --fs-question:19px;--fw-question:600;--lh-question:1.6;
  --fs-body:17px;--fw-body:400;--lh-body:1.6;
  --fs-btn:17px;--fw-btn:600;
  --fs-note:15px;--fw-note:500;
}
html,body,button,input,textarea,select{font-family:var(--qt-font)}
body{font-size:var(--fs-body);font-weight:var(--fw-body);line-height:var(--lh-body);-webkit-font-smoothing:antialiased}
button,input,textarea,select{font-size:inherit;letter-spacing:normal}
svg text{font-family:var(--qt-font)!important}
.disp{font-weight:var(--fw-section);letter-spacing:-.01em}
.h1,h1.disp{font-size:var(--fs-page);font-weight:var(--fw-page);line-height:1.3}
.h2,h2.disp{font-size:var(--fs-section);font-weight:var(--fw-section);line-height:1.35}
.btn{font-size:var(--fs-btn);font-weight:var(--fw-btn)}
.meta{font-size:var(--fs-note);font-weight:var(--fw-note);line-height:1.5}
.vt,.big .vt{font-size:var(--fs-verse);font-weight:var(--fw-verse);line-height:var(--lh-verse)}
.big .vt{font-size:21px}
.opt{font-size:17px;font-weight:500;line-height:1.5}
.opt.match{font-size:15px}
.qtext,.celnote textarea{font-size:17px;line-height:1.6;font-weight:400}
.pname,.pcard b{font-size:var(--fs-child);font-weight:var(--fw-child)}
.pcard,.btn{overflow-wrap:anywhere}
.chip,.vn,.qn{white-space:nowrap}
.pcard .pname{word-break:break-word;overflow-wrap:anywhere}
