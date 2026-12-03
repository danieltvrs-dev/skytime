import { createElement } from 'react'

import { getWeatherIcon } from '../utils/weatherIcons'

/**
 * Renderiza o ícone Lucide correspondente à chave `icon` do backend.
 * Usa createElement pra não criar um componente "dinâmico" durante o
 * render de quem consome (regra react-hooks/static-components).
 */
export default function WeatherIcon({ icon, ...props }) {
  return createElement(getWeatherIcon(icon), props)
}
