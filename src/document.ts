import reportCSS from './report.css?raw'

/** Accept only markup rendered by the Report component. */
export function reportDocument(markup:string){
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Digital Skills Report</title>
<style>body{margin:0 auto;max-width:1200px}
${reportCSS}
</style>
</head>
<body>${markup}</body>
</html>`
}
