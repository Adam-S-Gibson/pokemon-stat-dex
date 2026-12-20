import{n as e,r as t}from"./utils-BQ5l03MO.js";import{n,t as r}from"./pokeapi-DDbkn2lt.js";import{c as i,d as a,l as o,s,t as c}from"./index-DEG1tGzx.js";var l=e=>{let t=new Map;e.forEach(e=>t.set(e.id,e));let n=(t,r)=>{let i=r===null?null:d(t.evolutions[0]??null),a=e.filter(e=>e.evolves_from_species_id===t.id).map(e=>n(e,t.id));return{id:t.id,name:t.name,triggerFromParent:i,children:a}};return e.filter(e=>e.evolves_from_species_id===null).map(e=>n(e,null))},u={day:`Day`,night:`Night`,dusk:`Dusk`},d=t=>{if(!t)return`Evolves`;let n=[],r=t.trigger?.name;if(r===`level-up`?t.min_level===null?n.push(`Level up`):n.push(`Lv ${t.min_level}`):r===`use-item`&&t.item?n.push(f(t.item.name)):r===`trade`?(n.push(`Trade`),t.heldItem&&n.push(`holding ${f(t.heldItem.name)}`),t.tradeSpecies&&n.push(`for ${e(t.tradeSpecies.name)}`)):r===`shed`?n.push(`Level 20 (Shed)`):r&&n.push(r.split(`-`).map(t=>e(t)).join(` `)),t.min_happiness!==null&&n.push(`high friendship`),t.min_affection!==null&&n.push(`high affection`),t.min_beauty!==null&&n.push(`high beauty`),t.needs_overworld_rain&&n.push(`in rain`),t.time_of_day){let e=u[t.time_of_day];e&&n.push(e)}return t.location&&n.push(`at ${e(t.location.name)}`),t.knownMove&&n.push(`knowing ${e(t.knownMove.name)}`),t.knownMoveType&&n.push(`${e(t.knownMoveType.name)}-type move`),t.partySpecies&&n.push(`w/ ${e(t.partySpecies.name)} in party`),t.partyType&&n.push(`w/ ${e(t.partyType.name)}-type in party`),t.gender_id===1&&n.push(`female`),t.gender_id===2&&n.push(`male`),t.relative_physical_stats===1&&n.push(`Atk > Def`),t.relative_physical_stats===-1&&n.push(`Def > Atk`),t.relative_physical_stats===0&&n.push(`Atk = Def`),t.turn_upside_down&&n.push(`device upside-down`),n.join(`, `)||`Evolves`},f=t=>t.split(`-`).map(t=>e(t)).join(` `),p=`query evolutionChain($chainId: Int!) {
  chain: evolutionchain(where: {id: {_eq: $chainId}}, limit: 1) {
    id
    species: pokemonspecies(order_by: {id: asc}) {
      id
      name
      evolves_from_species_id
      evolutions: pokemonevolutions {
        min_level
        min_happiness
        min_affection
        min_beauty
        needs_overworld_rain
        time_of_day
        turn_upside_down
        gender_id
        relative_physical_stats
        trigger: evolutiontrigger { name }
        item: item { name }
        heldItem: ItemByHeldItemId { name }
        knownMove: move { name }
        knownMoveType: type { name }
        location: location { name }
        partySpecies: PokemonspecyByPartySpeciesId { name }
        partyType: TypeByPartyTypeId { name }
        tradeSpecies: PokemonspecyByTradeSpeciesId { name }
      }
    }
  }
}`,m=e=>n({queryKey:[`evolution-chain`,e],queryFn:({signal:t})=>r(p,{chainId:e},t).then(e=>({chain:e.chain[0]??null})),enabled:typeof e==`number`&&e>0,staleTime:1/0}),h=t(),g=({node:t,currentSpeciesId:n,shiny:r})=>{let i=t.id===n,o=(0,h.jsxs)(h.Fragment,{children:[(0,h.jsx)(`img`,{src:c(t.id,r),alt:e(t.name),width:96,height:96,loading:`lazy`,className:`h-20 w-20 object-contain`}),(0,h.jsxs)(`span`,{className:`font-pixel text-[0.5rem] mt-1 text-(--color-gb-shadow)`,children:[`#`,String(t.id).padStart(4,`0`)]}),(0,h.jsx)(`span`,{className:`text-base`,children:e(t.name)})]});return(0,h.jsx)(a,{to:`/pokemon/${t.id}`,className:`flex flex-col items-center p-2 border-2 border-(--color-gb-ink) transition-transform hover:-translate-y-1 ${i?`bg-(--color-gb-screen-light)`:`bg-(--color-gb-off)`}`,children:o})},_=({node:e,currentSpeciesId:t,shiny:n})=>(0,h.jsxs)(`div`,{className:`flex items-center gap-3 md:gap-4`,children:[(0,h.jsx)(g,{node:e,currentSpeciesId:t,shiny:n}),e.children.length>0&&(0,h.jsx)(`div`,{className:`flex flex-col gap-3`,children:e.children.map(e=>(0,h.jsxs)(`div`,{className:`flex items-center gap-3 md:gap-4`,children:[(0,h.jsxs)(`div`,{className:`flex flex-col items-center text-center`,children:[(0,h.jsx)(`span`,{className:`font-pixel text-[0.5rem] uppercase text-(--color-gb-shadow) whitespace-normal max-w-32`,children:e.triggerFromParent}),(0,h.jsx)(`span`,{className:`text-base leading-none`,children:`→`})]}),(0,h.jsx)(_,{node:e,currentSpeciesId:t,shiny:n})]},e.id))})]}),v=({chainId:e,currentSpeciesId:t,shiny:n})=>{let r=m(e),a=r.isLoading,c=r.data?.chain?.species,u=c?l(c):[],d=u.some(e=>e.children.length>0||u.length>1);return(0,h.jsxs)(s,{children:[(0,h.jsx)(o,{children:(0,h.jsx)(`h2`,{className:`font-pixel text-base md:text-lg`,children:`Evolution Chain`})}),(0,h.jsx)(i,{children:a?(0,h.jsx)(`p`,{className:`text-base text-(--color-gb-shadow)`,children:`Loading…`}):d?(0,h.jsx)(`div`,{className:`overflow-x-auto py-2`,children:(0,h.jsx)(`div`,{className:`flex flex-col gap-4 w-fit mx-auto`,children:u.map(e=>(0,h.jsx)(_,{node:e,currentSpeciesId:t,shiny:n},e.id))})}):(0,h.jsx)(`p`,{className:`text-base text-(--color-gb-shadow)`,children:`This Pokémon does not evolve.`})})]})};export{v as EvolutionCard};