import axios from 'axios'

// URL base da API. Em dev assume FastAPI local; em deploy, define VITE_API_URL.
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

// Backend roda no Render free, que dorme após inatividade e leva ~30-60s
// pra acordar (cold start). 15s cortava a primeira requisição no meio.
const api = axios.create({
  baseURL,
  timeout: 70000,
})

// Mensagem amigável em vez do "timeout of Nms exceeded" cru do axios.
api.interceptors.response.use(undefined, (error) => {
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    error.message =
      'O servidor demorou demais pra responder. Ele pode estar acordando — tente de novo em instantes.'
  }
  return Promise.reject(error)
})

export default api
