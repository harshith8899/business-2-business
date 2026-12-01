// Sends the apex and www hosts to the app host, keeping path + query.
// Mirrors the 308 redirects the old Vercel project had.
const TARGET = 'https://app.digitallyindustriesdevelopment.com'

export default {
  fetch(request) {
    const url = new URL(request.url)
    return Response.redirect(TARGET + url.pathname + url.search, 308)
  },
}
