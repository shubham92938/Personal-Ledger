/** Display calendar dates without changing their stored ISO value. Two-digit years mean 2000–2099. */
export function displayDate(iso:string):string {
 const match=/^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
 if(!match)return iso;
 const [,year,month,day]=match;
 return `${day}/${month}/${year.startsWith('20')?year.slice(2):year}`;
}
/** Accept DD/MM/YY (2000–2099) or DD/MM/YYYY for other years. */
export function parseDate(value:string):string|null {
 const match=/^(\d{2})\/(\d{2})\/(\d{2}|\d{4})$/.exec(value.trim());
 if(!match)return null;
 const [,day,month,y]=match;const year=y.length===2?`20${y}`:y;
 const n=Number(year),m=Number(month),d=Number(day);if(n<1900||n>9999)return null;
 const check=new Date(Date.UTC(n,m-1,d));
 if(check.getUTCFullYear()!==n||check.getUTCMonth()!==m-1||check.getUTCDate()!==d)return null;
 return `${year}-${month}-${day}`;
}
/** Month or exact-day history filter, returned in ISO prefix order. */
export function parseDateFilter(value:string):string|null {
 const trimmed=value.trim();
 if(trimmed.includes('/') && trimmed.split('/').length===3)return parseDate(trimmed);
 const m=/^(\d{2})\/(\d{2}|\d{4})$/.exec(trimmed);
 if(!m)return null;
 const month=Number(m[1]),year=m[2].length===2?`20${m[2]}`:m[2];
 if(month<1||month>12||Number(year)<1900||Number(year)>9999)return null;
 return `${year}-${m[1]}`;
}
