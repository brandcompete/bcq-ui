import axios from 'axios'

// HTTP client: import http from '../http', then http.get(url).then(({ data }) => ...). One instance for the whole app, so
// the base URL, headers and interceptors are set here
const http = axios.create()

export default http
