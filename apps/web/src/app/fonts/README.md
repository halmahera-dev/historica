# Inter

`inter-latin.woff2` is a subset of `InterVariable.woff2` from <https://rsms.me/inter/>, under the license in `LICENSE.txt`. It keeps Latin text, both axes (`opsz` 14 to 32, `wght` cut to 400 to 700) and the features the app uses. The Google Fonts build is not used, because it may leave out the character variants.

To build it again, run:

```bash
uvx --from 'fonttools[woff]' pyftsubset InterVariable.woff2 \
  --unicodes="U+0000-024F,U+0259,U+02B0-02FF,U+0300-036F,U+1E00-1EFF,U+2000-206F,U+2070-209F,U+20A0-20CF,U+2100-214F,U+2150-218F,U+2190-21FF,U+2200-22FF,U+25A0-25FF,U+2713-2717,U+FEFF,U+FFFD" \
  --layout-features='ccmp,locl,mark,mkmk,kern,liga,calt,case,tnum,pnum,frac,numr,dnom,zero,sups,cv05,cv08,ss07,ss08' \
  --flavor=woff2 --output-file=subset.woff2
uvx --from 'fonttools[woff]' fonttools varLib.instancer subset.woff2 wght=400:700 -o inter-latin.woff2
```
