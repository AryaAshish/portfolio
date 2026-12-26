import { motion, useReducedMotion } from 'framer-motion'
import s from './Field.module.css'

// Matching cubic segments let the same stroke bend into each new scene.
const strokes = [
  'M0 455 C110 455 140 484 240 475 C350 465 380 445 330 440 C270 434 190 468 170 441 C158 422 201 419 229 411 C238 410 241 411 248 411',
  'M0 455 C70 455 95 460 162 427 C182 414 210 409 233 388 C252 396 264 401 273 397 C291 378 307 365 320 350 C335 362 347 360 363 372',
  'M0 455 C132 475 202 450 244 456 C296 464 319 414 285 429 C257 444 313 469 336 437 C369 394 359 378 346 403 C332 437 368 390 379 376',
  'M0 455 C110 455 287 493 386 445 C423 427 446 385 466 348 C479 324 484 324 506 325 C514 325 520 326 530 326 C530 323 531 318 532 314',
  'M0 455 C126 455 161 393 258 405 C360 419 402 381 367 357 C320 324 284 390 371 368 C458 346 452 289 492 274 C530 260 543 243 550 232'
]

export function Thread({index}:{index:number}) {
  const reduced = useReducedMotion()
  return <svg className={s.thread} viewBox="0 0 768 448" aria-hidden="true">
    <motion.path initial={false} animate={{ d: strokes[index] }}
      transition={{duration: reduced ? 0 : 1.55, ease:[.45,0,.15,1]}}
      markerEnd="url(#ink-tip)" />
    <defs><marker id="ink-tip" markerWidth="6" markerHeight="6" refX="3" refY="3">
      <circle cx="3" cy="3" r="2" fill="currentColor" stroke="none"/>
    </marker></defs>
  </svg>
}

export function Details({index}:{index:number}) {
  return <svg viewBox="0 0 768 448" aria-hidden="true">
    {index===0 && <>
      {[234,575].map(x=><circle key={x} className={s.rim} cx={x} cy="334" r="58" strokeDasharray="46 64 16 56"/>)}
      {Array.from({length:16},(_,i)=><path key={i} className={s.wind} style={{animationDelay:-i*.13+'s'}}
        d={'M'+(i%2 ? 170 : 720)+' '+(i*83%390+26)+'h'+(18+i*3)}/>)}
    </>}
    {index===1 && Array.from({length:85},(_,i)=><circle className={s.snow} key={i} cx={i*193%768} cy={i*73%440} r={1+i%3} style={{animationDelay:-i*.37+'s'}}/>)}
    {(index===2 || index===3) && [0,1,2].map(i=><path key={i} className={s.steam} style={{animationDelay:-i+'s'}}
      d={index===2?'M630 350q-20 -21 0 -40t0 -40':'M650 285q-20 -21 0 -40t0 -40'}/>)}
    {index===2 && <path className={s.pen} d="M378 375L326 309"/>}
    {index===3 && <>
      <path className={s.type} d="M493 310l49 3m-60 4 45 3"/>
      <path className={s.cursor} d="M532 314l-2 12"/>
    </>}
    {index===4 && <>
      {Array.from({length:15},(_,i)=><circle key={i} className={s.air} cx={553+i*5%29} cy="184" r={2+i%5} style={{animationDelay:-i*.29+'s'}}/>)}
      <g className={s.bell} stroke="white">
        <path d="M638 247C650 198 749 229 747 286Q692 245 638 247Z" fill="#fff4"/>
        {[0,12,24,36].map(x=><path key={x} transform={'translate('+x+' 0)'} d="M672 263q-20 44 -68 47t-70 37"/>)}
      </g>
    </>}
  </svg>
}
