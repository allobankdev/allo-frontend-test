import axios from 'axios'

const apiClient = axios.create({
  baseURL: "https://lldev.thespacedevs.com/2.2.0/config/launcher",
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
})

export default apiClient
