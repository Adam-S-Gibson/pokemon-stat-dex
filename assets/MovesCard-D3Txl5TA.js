import{i as e,n as t,o as n,r}from"./utils-BQ5l03MO.js";import{n as i,t as a}from"./pokeapi-DDbkn2lt.js";import{c as o,i as s,l as c,o as l,r as u,s as d}from"./index-DEG1tGzx.js";import{t as f}from"./PixelSelect-DSaHFAqV.js";var p=n(e(),1),m=e=>e.replace(/\f/g,` `).replace(/\n/g,` `).replace(/\s+/g,` `).trim(),h=e=>({key:`${e.moveLearnMethod.name}-${e.move.name}`,name:e.move.name,level:e.level,type:e.move.moveType.name,damageClass:e.move.damageClass?.name??`status`,power:e.move.power,accuracy:e.move.accuracy,pp:e.move.pp,description:e.move.flavorTexts?.[0]?.flavor_text?m(e.move.flavorTexts[0].flavor_text):null,effect:e.move.moveEffect?.effectTexts[0]?.short_effect??null}),g=e=>{let t={};for(let n of e){let e=n.moveLearnMethod.name;t[e]||(t[e]=new Map);let r=t[e],i=r.get(n.move.name);i?e===`level-up`&&n.level>0&&(i.level===0||n.level<i.level)&&(i.level=n.level):r.set(n.move.name,h(n))}let n={};for(let[e,r]of Object.entries(t)){let t=Array.from(r.values());t.sort((t,n)=>e===`level-up`&&t.level!==n.level?t.level-n.level:t.name.localeCompare(n.name)),n[e]=t}return n},_=`query pokemonMovesById($pokemonId: Int!) {
  pokemon: pokemonform_aggregate(
    where: { pokemon: { pokemon_species_id: { _eq: $pokemonId } } }
    order_by: [{ is_default: desc }, { form_order: asc }]
  ) {
    forms: nodes {
      form_name
      pokemonInfo: pokemon {
        id
        pokemonMoves: pokemonmoves(
          order_by: [{level: asc}, {move_id: asc}]
        ) {
          level
          moveLearnMethod: movelearnmethod { name }
          versionGroup: versiongroup { name generation_id }
          move: move {
            name
            power
            accuracy
            pp
            moveType: type { name }
            damageClass: movedamageclass { name }
            flavorTexts: moveflavortexts(
              where: {language_id: {_eq: 9}}
              order_by: {version_group_id: desc}
              limit: 1
            ) {
              flavor_text
            }
            moveEffect: moveeffect {
              effectTexts: moveeffecteffecttexts(
                where: {language_id: {_eq: 9}}
                limit: 1
              ) {
                short_effect
              }
            }
          }
        }
      }
    }
  }
}`,v=(e,t=!0)=>i({queryKey:[`pokemon-moves`,e],queryFn:({signal:t})=>a(_,{pokemonId:e},t),enabled:t&&e>0}),y=r(),b={"level-up":`Level Up`,machine:`TM/HM`,egg:`Egg`,tutor:`Move Tutor`},x=[`level-up`,`machine`,`egg`,`tutor`],S=e=>b[e]??e.split(`-`).map(e=>t(e)).join(` `),C=e=>e.split(`-`).map(e=>t(e)).join(` `),w=e=>e.split(`-`).map(e=>t(e)).join(` `),T=[`I`,`II`,`III`,`IV`,`V`,`VI`,`VII`,`VIII`,`IX`],E=e=>e>=1&&e<=T.length?`Gen ${T[e-1]}`:`Other`,D={physical:`Physical`,special:`Special`,status:`Status`},O=({speciesId:e,formName:t})=>{let{gen:n,versionGroup:r,setVersion:i}=s(),a=v(e),m=a.isLoading,h=(0,p.useMemo)(()=>(a.data?.pokemon.forms.find(e=>e.form_name===t))?.pokemonInfo.pokemonMoves??[],[a.data,t]),_=(0,p.useMemo)(()=>{let e=new Map;for(let t of h)e.has(t.versionGroup.name)||e.set(t.versionGroup.name,t.versionGroup.generation_id);return Array.from(e.entries()).sort((e,t)=>e[1]-t[1]||e[0].localeCompare(t[0])).map(([e,t])=>({name:e,generation:t}))},[h]),b=(0,p.useMemo)(()=>n===null?_:_.filter(e=>e.generation===n),[_,n]),T=r&&b.some(e=>e.name===r)?r:b[b.length-1]?.name??null,O=e=>{let t=u[e]?.[0];t&&i(t)},k=(0,p.useMemo)(()=>T?h.filter(e=>e.versionGroup.name===T):[],[h,T]),A=(0,p.useMemo)(()=>g(k),[k]),j=(0,p.useMemo)(()=>{let e=Object.keys(A),t=x.filter(t=>e.includes(t)),n=e.filter(e=>!x.includes(e)).sort();return[...t,...n]},[A]),[M,N]=(0,p.useState)(null),P=M??j[0]??null,F=P?A[P]:[],I=P===`level-up`,[L,R]=(0,p.useState)(null),z=e=>R(t=>t===e?null:e);return(0,y.jsxs)(d,{children:[(0,y.jsx)(c,{children:(0,y.jsx)(`h2`,{className:`font-pixel text-base md:text-lg`,children:`Moves`})}),(0,y.jsx)(o,{children:m&&j.length===0?(0,y.jsx)(`p`,{className:`text-base text-(--color-gb-shadow)`,children:`Loading moves…`}):j.length===0?(0,y.jsx)(`p`,{className:`text-base`,children:`No moves found.`}):(0,y.jsxs)(y.Fragment,{children:[(0,y.jsxs)(`div`,{className:`flex flex-wrap items-center justify-between gap-3 mb-4`,children:[b.length>1&&T?(0,y.jsxs)(`label`,{className:`flex items-center gap-2`,children:[(0,y.jsx)(`span`,{className:`font-pixel text-[0.55rem] uppercase`,children:`Game`}),(0,y.jsx)(f,{ariaLabel:`Version group`,value:T,onChange:e=>{O(e),R(null)},options:b.map(e=>({value:e.name,label:w(e.name),group:E(e.generation)}))})]}):(0,y.jsx)(`span`,{}),P&&(0,y.jsx)(`div`,{role:`tablist`,"aria-label":`Move learn methods`,className:`flex flex-wrap gap-2`,children:j.map(e=>{let t=e===P;return(0,y.jsxs)(`button`,{type:`button`,role:`tab`,"aria-selected":t,"aria-pressed":t,onClick:()=>{N(e),R(null)},className:`pixel-button text-[0.55rem]!`,children:[S(e),(0,y.jsxs)(`span`,{className:`ml-1.5 opacity-75`,children:[`(`,A[e].length,`)`]})]},e)})})]}),(0,y.jsx)(`div`,{className:`overflow-x-auto border-2 border-(--color-gb-ink) [content-visibility:auto] [contain-intrinsic-size:auto_600px]`,children:(0,y.jsxs)(`table`,{className:`w-full text-base`,children:[(0,y.jsx)(`thead`,{className:`bg-(--color-gb-ink) text-(--color-gb-off) font-pixel text-[0.55rem] uppercase`,children:(0,y.jsxs)(`tr`,{children:[I&&(0,y.jsx)(`th`,{className:`px-2 py-2 text-left`,children:`Lv.`}),(0,y.jsx)(`th`,{className:`px-2 py-2 text-left`,children:`Move`}),(0,y.jsx)(`th`,{className:`px-2 py-2 text-left`,children:`Type`}),(0,y.jsx)(`th`,{className:`px-2 py-2 text-left`,children:`Cat.`}),(0,y.jsx)(`th`,{className:`px-2 py-2 text-right`,children:`Pow.`}),(0,y.jsx)(`th`,{className:`px-2 py-2 text-right`,children:`Acc.`}),(0,y.jsx)(`th`,{className:`px-2 py-2 text-right`,children:`PP`})]})}),(0,y.jsx)(`tbody`,{children:F.map((e,t)=>{let n=L===e.key,r=t%2==0?`bg-(--color-gb-off)`:`bg-(--color-gb-screen-light)`,i=e.description||e.effect,a=I?7:6;return(0,y.jsxs)(p.Fragment,{children:[(0,y.jsxs)(`tr`,{className:`${r} ${i?`cursor-pointer`:``}`,onClick:i?()=>z(e.key):void 0,children:[I&&(0,y.jsx)(`td`,{className:`px-2 py-1.5 tabular-nums`,children:e.level>0?e.level:`—`}),(0,y.jsxs)(`td`,{className:`px-2 py-1.5 font-semibold`,children:[C(e.name),i&&(0,y.jsx)(`span`,{className:`ml-1 text-(--color-gb-shadow)`,children:n?`▾`:`▸`})]}),(0,y.jsx)(`td`,{className:`px-2 py-1.5`,children:(0,y.jsx)(l,{type:e.type})}),(0,y.jsx)(`td`,{className:`px-2 py-1.5`,children:D[e.damageClass]??e.damageClass}),(0,y.jsx)(`td`,{className:`px-2 py-1.5 tabular-nums text-right`,children:e.power??`—`}),(0,y.jsx)(`td`,{className:`px-2 py-1.5 tabular-nums text-right`,children:e.accuracy??`—`}),(0,y.jsx)(`td`,{className:`px-2 py-1.5 tabular-nums text-right`,children:e.pp??`—`})]}),n&&i&&(0,y.jsx)(`tr`,{className:r,children:(0,y.jsxs)(`td`,{colSpan:a,className:`px-2 pb-3 pt-1`,children:[e.description&&(0,y.jsx)(`p`,{className:`text-base italic`,children:e.description}),e.effect&&(0,y.jsx)(`p`,{className:`text-sm text-(--color-gb-shadow) mt-1`,children:e.effect})]})})]},e.key)})})]})})]})})]})};export{O as MovesCard};