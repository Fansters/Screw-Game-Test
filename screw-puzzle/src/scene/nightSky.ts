// Screen-space decoration never enters lighting, picking or shadow passes.
export const NIGHT_STARS=Array.from({length:76},(_,i)=>({
  x:3+((i*61.803398875)%94),y:3+((i*37.50776405)%78),
  size:i%7===0?2.5:i%3===0?2:1.5,opacity:.48+(i%5)*.08,
}));
