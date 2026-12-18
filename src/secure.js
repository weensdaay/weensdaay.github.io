// Keep old GitHub Pages and typed HTTP links on the HTTPS domain.
if (location.protocol==='http:' && ['weensdaay.com','www.weensdaay.com'].includes(location.hostname)){
  const next=new URL(location.href);
  next.protocol='https:';
  next.host='weensdaay.com';
  next.port='';
  location.replace(next.href);
}
