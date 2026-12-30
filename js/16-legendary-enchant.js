

// Bregathyel 1.0.7: Enchant exclusivo animado nas 12 armas lendárias únicas.
// A galeria, o catálogo, o baú e a mochila usam imageMarkup(x): SEM aura.
// Densidade 160% e velocidade 180%: parâmetros aprovados na demonstração.
'use strict';
const UNIQUE_ENCHANT_PROFILES = Object.freeze({
  matadora_de_dragoes: {base:'#f2211a', light:'#ff9137', deep:'#92102e', from:.35, to:.98},
  olho_do_infinito: {base:'#258dff', light:'#8aecff', deep:'#204fa9', from:.07, to:.94},
  cajado_do_eclipse: {base:'#a04aff', light:'#e4abff', deep:'#4b178b', from:.035, to:.92},
  ultimo_sussurro: {base:'#3ecb65', light:'#b8ff8e', deep:'#176941', from:.09, to:.96},
  luz_da_redencao: {base:'#ffca54', light:'#fff6b2', deep:'#db761e', from:.04, to:.88},
  juramento_eterno: {base:'#f3cf7b', light:'#ffffff', deep:'#cf9730', from:.09, to:.98},
  furia_dos_ancestrais: {base:'#ff6825', light:'#ffcc61', deep:'#af1f08', from:.05, to:.96},
  abraco_da_floresta: {base:'#45d85b', light:'#b2ffb2', deep:'#127c51', from:.04, to:.95},
  ultima_cancao: {base:'#e94cbb', light:'#ffc3f6', deep:'#9e298d', from:.05, to:.97},
  punhos_do_trovao: {base:'#368bff', light:'#c9f5ff', deep:'#2a41a2', from:.03, to:.94},
  coracao_da_tempestade: {base:'#40d8ed', light:'#ffffff', deep:'#1780b9', from:.03, to:.94},
  pacto_do_abismo: {base:'#a24be2', light:'#f1baff', deep:'#42147a', from:.04, to:.97}
});
// Silhuetas pré-calculadas a partir das 12 artes aprovadas, sem ler pixels no navegador.
const UNIQUE_ENCHANT_OUTLINES = Object.freeze({
  matadora_de_dragoes: "AO9wcnBzb3RtdWx2a3dqeGl5aHpne2d7Z3tne2d7aHtoe2l6aXtqemp6a3pse2t7bHxsfWx+bIBsgmyEbIdsimyMbI5skGySbJNslGyVbJZsmGyZbJpsm2ybaZxonGSdY51fnl6eWZ1YnVacVZxUm1ObUppSmlCaUJpPmlCaT5lPmU6YT5dOlk6WTpVOlU2UTZRNlEyVTJVMlUyVTJVMlUyVTJVMlUyUTJRMlE2UTZNOkVCRUY9TjlSMV4xYiVqJW4hciFyHXIddhl2GXoZehl6GXoZehl6GXYZdh1yHXYdch12GXIZdhl2FXoVehF+EX4RghGCDYINgg2CDYINgg2CDYINgg2CDYINgg2CDYINgg2CDYINgg2CDYIRgg2CEYINghGCDYINgg2CDYIRghGCEYIRghGCEYINgg2CDYINgg2CDYINgg2CDYINgg2CDYINgg2CDYINgg2CDYINgg2CEYIRghGCEYIRfhF+EXoVehV6GXoZdhlyGXIdch1yIXIhch1yHXIZdhl6GXoZehV+FX4RfhGCEYINgg2GCYYJigmKBYoFigGOAZIBkgGR/ZH5mfmZ+Zn5nfGh8aHxofGl6anpqemt5bHhseGx4bndudm52b3ZwdHB0cHRxdHFzcnM=",
  olho_do_infinito: "Aux0fXR9c350f3SBdYJ1hHeFeIZ6h3yIfIl9i36Mfo1+jn6Qf5B/kn+Sf5N+k36UfpR9lHyUfpR+lICVf5SBlICUgpR/lH6Ue5N6knaSdZJxknCRcJFvkW6QbpBukG2QbY9sj2yPbI9sjmyOa45qjmqOaY1pjWiNaIxmjGaMZoxmjGWMZYxmjGaLaItmi2iLZopnimaKZopkimSKY4pjimKJYoliiWKJYYlhiGCIYIhgiGCIX4hfiF6IXodeh16HXodehmCGYIZhhmGGY4ZjhmWGZYZnhWiFaoVohWqFZ4RphGaEZoRihGKEYIRghF6EXoNcg1yDXINbgluCW4JbgluCW4JbgluCW4FbgVuBW4FbgVuBW4BbgFuAXIBcgFyAXIBegF6AYIFggGCAYIBhgGCAYIBfgF6AXoBegV6BXoFegF6AXn9ef15+X35ffV99X31ffV98X31efF59XnxdfV19XX1efV59YH5gfmKAY4BlgmaCZoRohWqFbIZuhnCIcohziHaIdol2iXaKd4p3ineKd4p3ineKd4p3ineKdIp0iXGJcohviG+IbYhthm6FboRvgm+Bb4Bwfm99cH1vfG98bnpuem15bXhsd2t2anRoc2dxZm9kbmRsYmtiamFpYWg=",
  cajado_do_eclipse: "Ae54fnaBdIJxhW6Ga4pojGaOZpBkkWSSYpRilWCVYJZgll+XXphemF6ZXppfml6bXpxenF6cXp1dnV2dXJxcnFycXJxbm1qbWptanFmcWpxZnFqbWpxcm1ybXJtcmlyaXJpbmlqZWZhZmFiXWJdYlleVV5RXlFiUWJNYk1iTWJNZk1qTWpNbklySXJFekF+OYY5ijGOMZIplimWIZohmiGaHZoZmhmaFZoVmhWaFZoVlhWWFZIRkhGSEZIRkg2WDZYJmgmaCZ4JngmeDZoNmhGWEZIRjhGKEYYVghV+FXoZdhlyGWodZh1iHV4dWh1WHVIdUhlOGVYZVhVeEV4Rag1qDXIJcgluCWoJaglmCWIJYgleCVoJWglWCVINUg1SDU4RUhFSEVIRUhFWEVoRWhFiEWYRahFuEXIRdhF6DXoNegl6CXoJegl2CXYNcg1yDXIRchFuEWoRahFqEWYRYhFiEWIRYhFeEV4RWhFaEVoRWhFaDVoNXg1eDWINYhFiEWIRahFqFWoZahlyHXIhiiGKIaIhnimyJa4pwim+LboxtjG2NbYxujG6Lb4pxiXKIc4dzhnSGdIV2hHaEdYR1hHWEdoN2g3eCd4J3gniCeIB6gHqAeoB6f3t+e358fnx+fH0=",
  ultimo_sussurro: "Bep7h3uHe4d6iHqIeIl3inaLdIxyjW+ObpBskGqRapJokmiTZpRmlGWUZJRklWSVZJVklWSVZZVmlGeUaZRqlGuUbJVwlXCVcpVylnSWdJZ2lnWVdZV1lHWUdpN2knaRdpB2jnWNdotzinKIb4hth2qHaIZlhmOGYYZghV6FXodciFyKW4tajlqPWpJZlFiVWJZYl1iYV5hXmVeaV5pXmlebV5tYnFicWpxanFqdWp1anVqdWZ1ZnVidV51XnVadVp1VnFScVJxUnFScU5tTm1KaUppSmlKZUpVSlFaRVpBZjFmMXYheiGGHYodihmOGZIZkhmSFZYZlhWWGZYZkhmSHY4hjiGKJYIpgil6KXopdil2JXIhdh12GXYVdhF2DXYJdgl2BXYBdf11/XX5cflx9XHxcfFx7XHpbelt6W3hbeFt4Wnhbd1p2WnZadlp2WnVadFp0WnRadFpzWnNaclpyWnJaclpyWnJaclpxWnFacVtxW3FbcVtwXHBccFxwXHBccFxwXXBdcF5wXnBecF5wX3BfcGBwYHBgcGFwYnFicWJxYnFkcWRyZHJlcmZyZnJncmhyaHNpc2p0anRrdGx0bXVudW92cHZxdnJ3c3h1eHZ4d3l3eXh6eHp5enl6eXo=",
  luz_da_redencao: "A+t4eHh4eHh3eXd5dnp2enV7dHx0fHN9cn5wgG+BbIRrhGiHZ4hki2ONYo5gj1+QXpJck1uUWpVZlliXWJdXmFaZVZpVmlScUpxRnlCfT6BOoE6hTqFOoU+gUJ9RnlKdUpxTnFSbVJpVmlaaVplWmVaYV5hXmFiXWJZZllqUW5Nckl6RX5Bgj2GOYo1ijGOMZIxki2SLZIpliWaIZ4dohmiGaYVqhGuEbIRrhGuEa4RrhGuEa4VqhWqFaoZphmmGaYdoh2iIaIhniGaJZopmimaKZItkjGSMY41ijmKOYY9gkGCQX5Jekl2TXJRblVqVWpZZllmWWJZZlViUWpRalFqSWpJcklySXJJcklySXJJcklyTXJNblFuTW5NbklySXJFekF+OYI5hjWKMYoxjjGOMY4xjjGOMY4xjjGOMY4xji2OLY4tjiGSIZIRkhGeBaIBrfmt9bn1vfXJ9cn5yfnJ+cn5yfnJ+cn5yfnJ+cn5yfnJ+cn5yfnJ+cn5yfnJ+cn5yfnJ+cn5xf3F/cH9xf3CAcH9wgHCAcIBwgG+Bb4Fugm6CbINshGuFaoZphmmHaYZqhmqGbIRsg26CboJvgXCAcX9xf3J+cn5zfXR8dXx1e3Z6dnp3end5eHl4eXh5eHk=",
  juramento_eterno: "BOx7fHt8e3x6fHp9en55fnh/d4B2gXWCdIN0g3KEcoVxhnCGcIZwhnCGcIZxhnKFcoRzhHSDdIJ0gnSCdYF0gXWBdYF1gHWAdYB1gHWAdYB1gHWAdYB1gHWAcIRwhWuKaopmj2WQYJRflV6WXZZdl1yXXJhbmFuYWplamVqZWplamVqZWplamVqZWplamVuYW5lbmFuYXJhcmF2YXZddl16WXpZell+VYJRglGSRZJBnjmeOaotpi2yIbIlsiGyIbIhsiG2HbYduhm6GboZuhm+Gb4VvhW+FcIVwhXCEcIRwhHCEcIRwhHCEcIRwhHCEcYRxhHGEcYRxhHGDcYNxg3GDcYNxg3GDcYNxg3GDcYNxg3GDcYNxg3GDcYNxg3GDcYNxg3GDcYNxg3GDcYNxg3GDcYNxg3GDcYNxg3GDcYNxg3GDcYJxgnKCcoJygnKCcoJygnKCcoJygnKCcoJygnKCcoJygnKCcoJygnKCcoJygnKCcoJygnKCcoJyg3KDcoNyg3GDcYNxg3GDcoJygnKCcoJygnKCcoJygnOCc4JzgXOBdIF0gXSBdIB0gHSAdIB0gHWAdYB2f3Z/dn92fnZ+dn53fnd+eH14fXh9eHx5fHl8eXt6e3p7ent6enp6eno=",
  furia_dos_ancestrais: "A+10eXN5cnhyeHB4b3dtdmt2anVodGZ0ZXRjc2J4YHhgfl5+XYVchluMWo1ajlmOWI9XkFeQVpBWkVWRVJJUklWSVJJVk1STVpRVlVaVVpZWllWWVJZUllSXVJdTmFOYUphSmFKZUplRmVGYUZhQl1GXUJdRllGWUZVRk1KTUpBSkFKOU49TjFONU41UjlSOVI5Uj1SPVJBVkFWRVpFWkleSWJJYk1mUWpRalFyUXJRdlF6UX5Rgk2GTYpJjkmSSZpJokWqRbJFskW6Rb5BwkHCPcI9wjnCNcIxvjG+Lb4pvim6KbopuiW6JboluiW6Kbopuim6HboduhG2FbYJtg22AbYFtgm2CbIRshWyGbIdsiWyKbIxsjWyPbJBskWySa5JrkmuTa5Nrk2uTapJqkmqSapJpkmiRaJFnkWePZo9mjGaNZopni2aIZ4hmiWaJZolmiWWJZYlliWWKZYpkimSKZIpkimSKZIpkimSKZIpkimOKY4pjimOKYopji2KLY4tii2KKYopiimGKYYphimGJYYVhhWGAYoFhfGJ9YXlhemB6YHpgemB6YHpgemB6YHlheGJ4Y3hjeGR4ZHhkeGR4ZHlkeWR5ZHlkeWR5ZXhleGZ3ZnZodWl0anNrcmxxbHE=",
  abraco_da_floresta: "AOtbXFtdW19bX1tkW2RabFlsWHNXc1Z5VXpUf1KBUoNUhVOIVYtUjVaOVpBXklaTVZRUlVSWU5dTmFKZUplRmlKaUpxSnFKcU5BTkFSEVIVVe1V+VnNWdVZ3V3lYe1h7WXpaelp6Wnpaelp6Wnlbelt4W3hbd1t3W3Zbdlt2WXZZdlh3WndaeFx4XHheeV56XnpefF58Xn5cflyAXYBdgl+DX4NhgmGCY4BjgGR/ZH9kfWZ9Zn1nfWd7Z3tneGZ4ZnZkdmR0Y3Nhc2FyX3JfcV1wXW9bblxuXG5ebl1uX29ebmBvYG9gb2BvYG5hbWFtYWxhbGJsYmtha2FsYWxgbWBtYG5gbl9uX3BfcF9yX3JgdGB0YHZhdmJ2YnVjdWRzZHNlcmVyZnFmcWZwZnFmcmZyZnJmc2ZzZnRmdGZ0ZnRmdGZ0ZnRndGd0Z3RmdGV0ZHRjdGF1YHVedV51XXRcdFx0XHNcclxyXXJccV1xXXBecF1wXW9cb1xvW25bbltuW25cblxvXW9ecF9wYHJgc2F1YnZieGN4ZHpke2R7ZHxkfGN8Y3piemJ3YndidWJ1YnJicmJyYnJicmNyY3FkcGRwZW9mb2ZuZ25obWhtaG1pbGpsamxqbGpra2tra2tra2s=",
  ultima_cancao: "A+t8fHx8fHx7fXt9en56fniAeIB3gXaCdoN1g3WDdYN2g3aCdoJ3gXiBeIF4gXiBeIJ4gniCeIJ4g3iCeIN4gniCeIJ4hXiFeIl3iXeNdo52knWTdJRzlHOVcpVylnKWbpZulmqWaZZllmSVYJRelF2SXJNckluTW5Jak1qSWpRbk1uSXJBdjV6MYIlhiGOEZIRlgWWBZoBlgGSAZIBjgGKAYoBigGGAYYBggGCAYIBggGCAYIBfgF9/Xn9ef15/XX9cf1x/XH9bf1t/Wn9af1p/Wn9Zf1l/WX9Yf1h/WH9Yf1h/WH9Yf1h/WH9Zf1l/Wn9af1p/XX9df19/X39hf2F/Y39if2F/YH9gf2B/X39ef15/Xn9df1x/XH9cf1x/XH9cf1x/XH9df11/Xn9ef19/YH9gf2F/Yn9jfmR+ZH5lfmZ+Zn5mfmd+Z35nfmd+Z35nfmd+Z35nfmd+bH5sfnB+cH50fnR+eX55fnl+eX55fnl+eX55fnl+eX55fnl+eX55fnl+eX55fnl+eX55fnl+eX55fnl+eX55fnl+en55fnp+en56fnp+en56fnp9en16fXp9en16fXp9en16fXp9en16fXp9en16fXp9e3x7fHt8e3x8fHx8fHx8fHx8fHw=",
  punhos_do_trovao: "BumFjIWMhYyFjISMhI2DjoKPgZCAkn+TfZV8l3qZept4nXefdqB1onSjc6RypXKlcaZwpnCob6huqW6pbqpuqm2rbatsq2yrbKtsq2yrbKxorGitYq5ir1qwWrFSslGzTrNNs0qzSrNKs0mzSbRItEi0R7RGtUa1RLREtEK0QrJAskCxP7A+rz6vPa89rz2wPLA9sD2xPbI9sj2xPrE+sT6xPrA/sD+wP7E/sT+xPrI+sj6zPbM8szyzO7Q7szqzOrM5szmyObM5sjmzOrM6szq0O7Q7tDy0PLQ8tDy1PLU9tT62PrY9tj62PLY8tju2O7U5tTm0OrQ6sjuyPLE8sD2wPq8+rj+tQKtAqkGmQqBDnUSYRZZGkUaQRo5Gj0aRRpJGlEaVRpZGl0aXR5hHmEiYSJhImEiXSZdJl0mXSZdJlkmXSZdJl0mYSZhJmEiYSJpImkiaSZpJm0qbS5xMnEycTZxOnU+dUJ5RnVKdVJpZmlqWYJZgk2aSZpBqkGqQaZBpkGiQaJBokGePZ4hnh2iAaH9od2h2aG5obmduZ25mbmZuZW5kbmRuZG5jbmJuYm5ibmFuYG5gb2BvYG9fb19wXnBecF5wXnBecGBxYHFicWJxZHFkcWZxZnFmcWZxZnE=",
  coracao_da_tempestade: "Aut/gH+AgIB/gYCBf4J/gn+DfoR+hH6Ee4R6hHaGdYZyiHGJbotvjG6Ob5BukG6SbZJtkmySaZNokmaSZZJkkmOSYpFikWGQYI5gjmCMX4xeil6MXYpcjFyMXI9bkFuSW5Jak1qUWpRalFyVXJRdlV2UX5RflGCTYJNgkmCRYZBij2OOZ45ojWyNbYxxjHKMdYx1jHSMdIxzi3OLcohyiHGGcYdyhHKFc4N0hHWEdYR2hHaEd4R3g3iDd4N3g3eDd4R3g3aDdoJ2gneCd4F3gXeAd4B3gHeAeIB4gHiAeIB4gHiAeIF4gXiCeIJ4gniCd4J3gnaCdoF2gXaAdoB2gHaAdoB2f3Z/dn92f3d/d393gHiAeIB4gHiAeIB4gHiAeIB3gHd/d393f3Z/dn92f3Z/dn93f3d/d394f3h/eIB4f3iAeIB4gHiAeIB4gHiAeIB4gHiAeIB4gHiAeIB4gHiAd4B4gHeAd4B3gHiAd4B4gHiAeIB4gHiAeIB4gXeBd4J3gnaCdoN2g3aEdYN1hHSEdIR0hHSEdIR0hHWDdYN2gnaCd4F3gXiBd4J3gnaCd4J2gneCd4J4gXiAeIB5gHl/eX96f3p+en56fnp+e357fXx9fHx8fHx8fHx8fHx8fHw=",
  pacto_do_abismo: "A+tkZmRmZGdlbGNsY3RgdGB8Xn1dhFqEWYdYiFuIWopdilyMX4xejmCPX5BdkVySWpNalFiUWJZYlliXV5hXmFaZVppVmlSaVJxTnFWcVJxWnVadWJ5YnlueW55cn1yfXaBcoF2gXKBcoFygXKBboFugW6BboFugXKBcoF6gXqBgoGCgYqBioGSfY59kn2OeZJ5knmWWZJZlj2aOZ4hniGiAaIFpgWmCaYJpgmmDaIRohGiFaIVnhmeGZoZmhmaGZoZmhWaEZoRlg2WCZIJkf2R/ZHxkfGR6ZHtkemR8ZH1kf2SBZINkhWSGZYhliGWKZYplimWKZYtli2SKZIpkiGSJZIhkiGSHY4hiiGKKYYphi2CMYIxgjV+OX45fj1+QX5BfkWCSYJJgk2GTYpRik2OUY5RklGSUZZRllWWVZpVmlWaVZpRmlGaUZpRmlGeUZ5RnlGaUZpRmlGaUZpRmlGaTZpNmkmeQaJBojmiNaItoi2iJaIhoiGiIaIdohmeFZ4RngmiCaIBogGh/aH5ofmd8Z3xmemZ5Zndmd2Z1ZnVmdmZ2ZnZldmV3ZXdld2V2ZnZmdmd0aHRodGh0aXNpc2pyanJqcmtxa3FrcWxwbHBscG1vbW9tb25ubm5ubm5ubm4="
});
function equippedLegendaryMarkup(item){
  // Estas chaves são internas e nunca são adicionadas ao artCatalog ou às listas padrão.
  let slug = item?.legendaryKey;
  if(!slug && item?.category==='Armas' && item?.rarity==='Lendário' && typeof LEGENDARY_DATA!=='undefined'){
    slug = LEGENDARY_DATA.find(([name])=>name===item.name)?.[1];
  }
  if(!UNIQUE_ENCHANT_PROFILES[slug])return imageMarkup(item);
  const src=itemArt(item);
  if(!src)return imageMarkup(item);
  return `<span class="unique-enchant" data-unique-enchant="${slug}" aria-label="Arma lendária única equipada com aura mágica animada"><canvas class="unique-mist-behind" aria-hidden="true"></canvas><img class="item-art" data-aura="${aura86(item)}" data-forge-tint="${forgeTint22(item)}"${metalLight25(item)} src="${src}" alt=""><canvas class="unique-mist-front" aria-hidden="true"></canvas>${marks31(item)}</span>`;
}
(function startLegendaryEnchants(){
  const SIZE=240, TAU=Math.PI*2, DENSITY=1.60, SPEED=1.80;
  const all=new Map();
  let running=false, previous=0, time=0;
  let visibleCount=0,sweepQueued=false;
  const visible=new Set();
  const io=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(e.isIntersecting&&all.has(e.target))visible.add(e.target);else visible.delete(e.target);
    }
    visibleCount=visible.size;
    if(visibleCount&&!running&&!document.hidden){running=true;previous=0;requestAnimationFrame(frame)}
  });
  const hexRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const rgba=(rgb,a)=>`rgba(${rgb[0]},${rgb[1]},${rgb[2]},${Math.max(0,Math.min(1,a))})`;
  function rand(n){const s=Math.sin(n*127.1+78.233)*43758.5453;return s-Math.floor(s)}
  function sprite(rgb){
    const c=document.createElement('canvas');c.width=c.height=96;
    const g=c.getContext('2d');
    if(!g)return c;
    const blobs=[[-12,6,32,.52],[12,-9,33,.63],[0,13,35,.47],[-14,-12,26,.38],[13,15,26,.39],[-3,-7,30,.54]];
    blobs.forEach(([dx,dy,r,op])=>{
      const gr=g.createRadialGradient(48+dx,48+dy,0,48+dx,48+dy,r);
      gr.addColorStop(0,rgba(rgb,op));gr.addColorStop(.3,rgba(rgb,op*.72));
      gr.addColorStop(.67,rgba(rgb,op*.25));gr.addColorStop(1,rgba(rgb,0));
      g.fillStyle=gr;g.fillRect(48+dx-r,48+dy-r,2*r,2*r);
    });
    return c;
  }
  const cloud = Array.from({length:64},(_,i)=>({side:i%2?1:-1,phase:rand(i+11),shift:rand(i+51)*8,
     rate:.65+rand(i+71)*.95,rad:12+rand(i+13)*13,alpha:.20+rand(i+104)*.28,spin:rand(i+117)*TAU,
     color:rand(i+92),lean:rand(i+67)*2-1}));
  const sparks = Array.from({length:48},(_,i)=>({side:i%2?1:-1,phase:rand(i+190),rate:.42+rand(i+220)*1.4,
     shift:rand(i+249)*15,rad:.7+rand(i+270)*1.7,seed:rand(i+330)*TAU}));
  const stamps={};
  Object.entries(UNIQUE_ENCHANT_PROFILES).forEach(([key,p])=>{
    stamps[key]=[sprite(hexRgb(p.base)),sprite(hexRgb(p.light)),sprite(hexRgb(p.deep))];
  });
  function scan(instance){
    const {image,profile:p}=instance;
    // Máscaras da própria arte: aura funciona mesmo quando o arquivo local
    // impede getImageData por restrições de segurança do navegador.
    const encoded=UNIQUE_ENCHANT_OUTLINES[instance.key];
    if(encoded){
      const bytes=atob(encoded);
      if(bytes.length===SIZE*2+2){
        const min=bytes.charCodeAt(0),max=bytes.charCodeAt(1);
        const start=Math.round(min+(max-min)*p.from);
        const end=Math.round(min+(max-min)*p.to);
        const bounds=Array.from({length:SIZE},(_,y)=>[bytes.charCodeAt(2+y*2),bytes.charCodeAt(3+y*2)]);
        Object.assign(instance,{bounds,start,end,initialized:true});
        return;
      }
    }
    const temp=document.createElement('canvas');temp.width=temp.height=SIZE;
    const ctx=temp.getContext('2d',{willReadFrequently:true});if(!ctx)return;
    const iw=image.naturalWidth,ih=image.naturalHeight;
    if(!iw||!ih)return;
    const ratio=Math.min(SIZE/iw,SIZE/ih),dw=iw*ratio,dh=ih*ratio;
    ctx.clearRect(0,0,SIZE,SIZE);
    ctx.drawImage(image,(SIZE-dw)/2,(SIZE-dh)/2,dw,dh);
    let data;
    try{data=ctx.getImageData(0,0,SIZE,SIZE).data}catch(e){return}
    const rows=[],centerY=[];
    for(let y=0;y<SIZE;y++){
      let lo=SIZE,hi=-1;
      for(let x=0;x<SIZE;x++)if(data[(y*SIZE+x)*4+3]>100){lo=Math.min(lo,x);hi=Math.max(hi,x)}
      rows[y]=hi>=lo?[lo,hi]:null;
      if(rows[y])centerY.push(y);
    }
    if(!centerY.length)return;
    const min=centerY[0],max=centerY[centerY.length-1],start=Math.round(min+(max-min)*p.from),end=Math.round(min+(max-min)*p.to);
    // Artigos com formato diferente (arco, foice, manoplas) usam sua própria silhueta.
    // Furos internos não alteram o envoltório: limites esquerdo e direito de cada linha.
    const smooth=[];
    function nearest(y){
      if(rows[y])return rows[y];
      for(let d=1;d<36;d++)if(rows[y-d])return rows[y-d];else if(rows[y+d])return rows[y+d];
      return [SIZE*.5,SIZE*.5];
    }
    for(let y=0;y<SIZE;y++){
      let l=0,r=0,n=0;
      for(let offset=-3;offset<=3;offset+=2){const v=nearest(Math.max(0,Math.min(SIZE-1,y+offset)));l+=v[0];r+=v[1];n++}
      smooth[y]=[l/n,r/n];
    }
    Object.assign(instance,{bounds:smooth,start,end,initialized:true});
  }
  function setup(el){
    if(all.has(el))return;
    const key=el.dataset.uniqueEnchant,profile=UNIQUE_ENCHANT_PROFILES[key];if(!profile)return;
    const back=el.querySelector('.unique-mist-behind'),front=el.querySelector('.unique-mist-front'),image=el.querySelector('img');
    if(!back||!front||!image)return;
    for(const canvas of [back,front]){canvas.width=SIZE;canvas.height=SIZE}
    const B=back.getContext('2d'),F=front.getContext('2d');if(!B||!F)return;
    const inst={el,image,key,profile,B,F,initialized:false};all.set(el,inst);io.observe(el);
    const load=()=>{if(el.isConnected)scan(inst)};
    if(image.complete)load();else image.addEventListener('load',load,{once:true});
  }
  function reconcile(){
    for(const [el] of all)if(!el.isConnected){io.unobserve(el);visible.delete(el);all.delete(el)}
    document.querySelectorAll('.unique-enchant[data-unique-enchant]').forEach(setup);
    if(visible.size&&!running&&!document.hidden){running=true;previous=0;requestAnimationFrame(frame)}
  }
  function frame(now){
    if(!visible.size||document.hidden){running=false;return}
    if(!previous||now-previous>=32){
      if(previous)time+=Math.min((now-previous)/1000,.10);previous=now;
      const modal=document.querySelector('dialog[open]');
      for(const el of visible){
        const inst=all.get(el);
        if(inst?.initialized&&el.isConnected&&(!modal||el.closest('dialog[open]')))paint(inst);
      }
    }
    if(visible.size)requestAnimationFrame(frame);else running=false;
  }
  function paint(i){
    const {B,F,start,end,bounds,key}=i;
    B.clearRect(0,0,SIZE,SIZE);F.clearRect(0,0,SIZE,SIZE);
    if(!bounds||end<=start)return;
    const span=end-start,base=hexRgb(i.profile.base),light=hexRgb(i.profile.light),deep=hexRgb(i.profile.deep);
    const picks=stamps[key];
    const edge=(y,side)=>bounds[Math.max(0,Math.min(SIZE-1,Math.round(y)))][side<0?0:1];
    B.save();B.globalCompositeOperation='screen';
    for(const p of cloud){
      const progress=(p.phase+time*.047*p.rate*SPEED)%1;
      const y=end-progress*span;
      const x=edge(y,p.side)+p.side*(5+p.shift+5*Math.sin(time*(.42+p.rate*.12)+p.spin)+3*Math.sin(y*.1+time*.8));
      const fade=Math.pow(Math.max(0,Math.sin(Math.PI*progress)),.5);
      const r=p.rad*(.88+Math.sin(time*.95+p.spin)*.17),opacity=p.alpha*(.45+.55*fade)*DENSITY;
      const sprite=picks[p.color<.62?0:p.color<.83?1:2];
      B.save();B.globalAlpha=Math.min(.98,opacity);B.translate(x,y);B.rotate(p.spin+time*.12*p.lean);
      B.drawImage(sprite,-r,-r*1.35,r*2,r*2.7);B.restore();
      if(p.spin<1.4){
        F.save();F.globalAlpha=opacity*.22;F.translate(edge(y,p.side)+p.side*3,y);
        F.drawImage(sprite,-r*.55,-r*.7,r*1.1,r*1.4);F.restore();
      }
    }
    // Linha de contato: acompanha a forma da arma, mas a névoa está FORA da lâmina.
    for(const side of [-1,1]){
      const grad=B.createLinearGradient(0,start,0,end);
      grad.addColorStop(0,rgba(base,0));grad.addColorStop(.13,rgba(base,.42));
      grad.addColorStop(.58,rgba(base,.53));grad.addColorStop(.9,rgba(base,.28));grad.addColorStop(1,rgba(base,0));
      B.beginPath();
      for(let y=start;y<=end;y+=2){const x=edge(y,side)+side*(3+2*Math.sin(time*1.9+y*.07));if(y===start)B.moveTo(x,y);else B.lineTo(x,y)}
      B.lineWidth=9;B.strokeStyle=grad;B.shadowColor=i.profile.base;B.shadowBlur=17;B.globalAlpha=.65*DENSITY;B.stroke();
    }
    B.restore();
    F.save();F.globalCompositeOperation='screen';
    // Fagulhas e traços mágicos que se afastam da silhueta, fluindo para o topo.
    for(let n=0;n<13;n++){
      const side=n%2?1:-1,progress=(rand(n+401)+time*(.058+rand(n+420)*.038)*SPEED)%1;
      const y=end-progress*span,x=edge(y,side)+side*3;
      F.globalAlpha=Math.min(1,(.21+.25*Math.sin(Math.PI*progress))*DENSITY);
      F.lineWidth=1.1+rand(n+450)*1.4;F.lineCap='round';F.strokeStyle=n%4===0?i.profile.light:i.profile.base;
      F.shadowColor=i.profile.base;F.shadowBlur=8;
      F.beginPath();F.moveTo(x,y+11);F.bezierCurveTo(x+side*(4+3*Math.sin(time*1.2+n)),y+6,
          x+side*(10+4*Math.sin(time*.9+n)),y-2,x+side*(7+3*Math.cos(time*.8+n)),y-12);F.stroke();
    }
    F.shadowBlur=0;
    for(const p of sparks){
      const progress=(p.phase+time*.078*p.rate*SPEED)%1;
      const y=end-progress*span,x=edge(y,p.side)+p.side*(3+p.shift+4*Math.sin(time*.9+p.seed));
      const alpha=Math.sin(Math.PI*progress)*(.35+.35*Math.sin(time*2+p.seed)**2)*DENSITY;
      F.globalAlpha=Math.min(1,alpha);
      const r=1.2+p.rad*.8;
      const gr=F.createRadialGradient(x,y,0,x,y,r*2.5);
      gr.addColorStop(0,rgba(light,alpha*.64));gr.addColorStop(.4,rgba(base,alpha*.24));gr.addColorStop(1,rgba(deep,0));
      F.fillStyle=gr;F.beginPath();F.arc(x,y,r*2.5,0,TAU);F.fill();
    }
    F.restore();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',begin,{once:true});else begin();
  function begin(){
    const selector='.unique-enchant[data-unique-enchant]';
    const observer=new MutationObserver(records=>{
      if(sweepQueued)return;
      for(const m of records){
        if([...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1&&(n.matches(selector)||n.querySelector(selector)))){
          sweepQueued=true;requestAnimationFrame(()=>{sweepQueued=false;reconcile()});break;
        }
      }
    });
    observer.observe(document.body,{subtree:true,childList:true});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)reconcile()});
    reconcile();
  }
})();


