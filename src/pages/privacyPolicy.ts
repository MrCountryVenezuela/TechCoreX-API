const LAST_UPDATED_ES = '29 de diciembre de 2026';
const LAST_UPDATED_EN = 'December 29, 2026';

export function renderPrivacyPolicyHtml(): string {
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Política de Privacidad / Privacy Policy — TechCore X</title>
  <meta name="description" content="Política de Privacidad oficial de TechCore X (Android) en Español e Inglés." />
  <style>
    :root {
      color-scheme: light dark;
      --bg: #f4f7fb;
      --card: #ffffff;
      --text: #0f172a;
      --muted: #475569;
      --accent: #0284c7;
      --accent-soft: #e0f2fe;
      --border: #e2e8f0;
      --badge-bg: #dcfce7;
      --badge-text: #166534;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #070d1a;
        --card: #0f172a;
        --text: #f1f5f9;
        --muted: #94a3b8;
        --accent: #38bdf8;
        --accent-soft: rgba(56, 189, 248, 0.14);
        --border: #1e293b;
        --badge-bg: rgba(34, 197, 94, 0.16);
        --badge-text: #86efac;
      }
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.65;
      padding: 24px 16px 56px;
    }
    .container {
      max-width: 820px;
      margin: 0 auto;
    }
    header {
      text-align: center;
      padding: 28px 20px 24px;
      margin-bottom: 24px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 24px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-weight: 800;
      font-size: 1.5rem;
      letter-spacing: -0.02em;
      color: var(--text);
    }
    .dot {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: linear-gradient(135deg, #38bdf8, #6366f1);
      display: inline-block;
    }
    .subtitle {
      margin: 8px 0 18px;
      color: var(--muted);
      font-size: 0.95rem;
    }
    .lang-nav {
      display: inline-flex;
      gap: 8px;
      padding: 4px;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 999px;
    }
    .lang-nav a {
      text-decoration: none;
      color: var(--muted);
      font-weight: 600;
      font-size: 0.88rem;
      padding: 7px 16px;
      border-radius: 999px;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .lang-nav a:hover,
    .lang-nav a.active {
      background: var(--accent-soft);
      color: var(--accent);
    }
    section.card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 24px;
      padding: 28px 26px;
      margin-bottom: 24px;
    }
    .section-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      border-bottom: 1px solid var(--border);
      padding-bottom: 14px;
      margin-bottom: 18px;
    }
    h1, h2 {
      margin: 0;
      letter-spacing: -0.015em;
    }
    h2 { font-size: 1.35rem; }
    h3 {
      margin: 22px 0 8px;
      font-size: 1.03rem;
      color: var(--accent);
    }
    p { margin: 0 0 12px; }
    ul {
      margin: 0 0 12px;
      padding-left: 20px;
    }
    li { margin-bottom: 6px; }
    .pill {
      display: inline-block;
      background: var(--badge-bg);
      color: var(--badge-text);
      font-weight: 600;
      font-size: 0.78rem;
      padding: 4px 12px;
      border-radius: 999px;
    }
    .updated {
      color: var(--muted);
      font-size: 0.86rem;
      margin-bottom: 16px;
    }
    .highlight {
      background: var(--accent-soft);
      border-left: 3px solid var(--accent);
      border-radius: 12px;
      padding: 14px 16px;
      margin: 14px 0 18px;
      font-size: 0.95rem;
    }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.86em;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 1px 6px;
    }
    footer {
      text-align: center;
      color: var(--muted);
      font-size: 0.84rem;
      margin-top: 8px;
    }
    @media (max-width: 520px) {
      section.card { padding: 22px 18px; }
      h2 { font-size: 1.2rem; }
    }
  </style>
</head>
<body>
  <main class="container">
    <header>
      <div class="brand"><span class="dot" aria-hidden="true"></span>TechCore X</div>
      <p class="subtitle">Política de Privacidad • Privacy Policy &nbsp;|&nbsp; DevCoreX / MrCountryVenezuela &nbsp;|&nbsp; Android (<code>com.techcorex.app</code>)</p>
      <nav class="lang-nav" aria-label="Idioma / Language">
        <a href="#es" class="active">Español</a>
        <a href="#en">English</a>
      </nav>
    </header>

    <!-- ESPAÑOL -->
    <section id="es" class="card" lang="es">
      <div class="section-head">
        <h2>Política de Privacidad (Español)</h2>
        <span class="pill">Cero recopilación de datos</span>
      </div>
      <p class="updated">Última actualización: ${LAST_UPDATED_ES}</p>

      <div class="highlight">
        <strong>Resumen:</strong> <strong>TechCore X</strong>, desarrollada por <strong>DevCoreX / MrCountryVenezuela</strong>, no recopila, almacena en servidores externos, vende ni comparte datos personales con terceros. No requiere registro ni inicio de sesión.
      </div>

      <h3>1. Datos que NO recopilamos</h3>
      <p>TechCore X no solicita ni recopila información personal identificable, incluyendo:</p>
      <ul>
        <li>Nombre, correo electrónico, número de teléfono ni credenciales de cuenta.</li>
        <li>Ubicación GPS precisa o aproximada.</li>
        <li>Contactos, fotografías, archivos personales, audio o cámara.</li>
        <li>Identificadores publicitarios, historial de navegación ni telemetría de terceros.</li>
      </ul>

      <h3>2. Conexión de red y notificaciones locales</h3>
      <p>La aplicación solo realiza consultas de <strong>solo lectura</strong> cifradas mediante <strong>HTTPS</strong> hacia su API pública (<code>https://tech-core-x-api.vercel.app</code>) para obtener especificaciones técnicas públicas de smartphones y tablets de 38 marcas. Estas consultas no incluyen datos personales ni identificadores del dispositivo.</p>
      <p>Asimismo, TechCore X puede utilizar <strong>notificaciones locales opcionales</strong> para avisarte sobre nuevos lanzamientos de smartphones y tablets; puedes activarlas o desactivarlas en cualquier momento desde Ajustes.</p>

      <h3>3. Almacenamiento exclusivamente local</h3>
      <p>Toda la personalización y el catálogo guardado funcionan de forma local en tu dispositivo:</p>
      <ul>
        <li><strong>Favoritos y caché del catálogo:</strong> guardados en una base de datos local SQLite (Room).</li>
        <li><strong>Preferencias:</strong> idioma, tema claro/oscuro, estilo visual, paleta de colores, país seleccionado (para mostrar bandas de red 4G/5G locales) y estado de notificaciones se guardan mediante Android DataStore en el propio teléfono.</li>
        <li><strong>Panel de hardware:</strong> los datos de RAM, frecuencias de CPU, pantalla, almacenamiento y batería mostrados en la pestaña Inicio se leen directamente del sistema operativo local y nunca salen del dispositivo.</li>
      </ul>
      <p>Puedes borrar todos los datos locales en cualquier momento eliminando el almacenamiento de la app desde los ajustes de Android o desinstalando TechCore X.</p>

      <h3>4. Permisos de Android</h3>
      <ul>
        <li><code>INTERNET</code> y <code>ACCESS_NETWORK_STATE</code>: necesarios para descargar especificaciones técnicas públicas mediante HTTPS.</li>
        <li><code>ACCESS_WIFI_STATE</code>: usado únicamente en el panel local de hardware para mostrar el estado de conexión Wi-Fi.</li>
        <li><code>POST_NOTIFICATIONS</code> (opcional): solo si activas avisos de nuevos lanzamientos en tu dispositivo.</li>
      </ul>

      <h3>5. Servicios de terceros y menores</h3>
      <p>TechCore X no integra SDKs de publicidad ni herramientas de seguimiento/analítica de terceros, y no recopila información de niños ni menores de 13 años.</p>

      <h3>6. Cambios en esta política</h3>
      <p>Si en el futuro se actualizan las funciones de la aplicación, esta página reflejará la fecha de la última revisión.</p>

      <h3>7. Contacto</h3>
      <p><strong>TechCore X</strong> es desarrollada por <strong>DevCoreX / MrCountryVenezuela</strong>. Si tienes preguntas, sugerencias o solicitudes relacionadas con esta Política de Privacidad, escríbenos a: <a href="mailto:devcorexofficial@gmail.com" style="color: var(--accent); font-weight: 600;">devcorexofficial@gmail.com</a>.</p>
    </section>

    <!-- ENGLISH -->
    <section id="en" class="card" lang="en">
      <div class="section-head">
        <h2>Privacy Policy (English)</h2>
        <span class="pill">Zero data collection</span>
      </div>
      <p class="updated">Last updated: ${LAST_UPDATED_EN}</p>

      <div class="highlight">
        <strong>Summary:</strong> <strong>TechCore X</strong>, developed by <strong>DevCoreX / MrCountryVenezuela</strong>, does not collect, store on external servers, sell, or share any personal data with third parties. No account registration or sign-in is required.
      </div>

      <h3>1. Data We Do NOT Collect</h3>
      <p>TechCore X does not request or collect personally identifiable information, including:</p>
      <ul>
        <li>Name, email address, phone number, or account credentials.</li>
        <li>Precise or approximate GPS location.</li>
        <li>Contacts, photos, personal files, microphone audio, or camera data.</li>
        <li>Advertising identifiers, browsing history, or third-party analytics telemetry.</li>
      </ul>

      <h3>2. Network Connection &amp; Local Notifications</h3>
      <p>The app only performs <strong>read-only</strong> encrypted <strong>HTTPS</strong> requests to its public API (<code>https://tech-core-x-api.vercel.app</code>) to retrieve publicly available technical specifications for smartphones and tablets across 38 brands. Requests do not contain personal user data or device identifiers.</p>
      <p>TechCore X may also send <strong>optional local notifications</strong> to alert you about newly announced smartphones and tablets; you can enable or disable them at any time in Settings.</p>

      <h3>3. Strictly Local On-Device Storage</h3>
      <p>All saved content and user preferences stay exclusively on your device:</p>
      <ul>
        <li><strong>Favorites &amp; catalog cache:</strong> stored in a local SQLite database (Room).</li>
        <li><strong>Preferences:</strong> language, light/dark theme, interface style, color palette, selected country (used to adapt local 4G/5G network band hints), and notification toggle are saved locally via Android DataStore.</li>
        <li><strong>Hardware dashboard:</strong> RAM, CPU frequencies, display, storage, and battery metrics on the Home tab are read locally from the operating system and never transmitted off the device.</li>
      </ul>
      <p>You can delete all local data at any time by clearing the app's storage in Android Settings or uninstalling TechCore X.</p>

      <h3>4. Android Permissions</h3>
      <ul>
        <li><code>INTERNET</code> and <code>ACCESS_NETWORK_STATE</code>: required to fetch public technical specifications over HTTPS.</li>
        <li><code>ACCESS_WIFI_STATE</code>: used strictly on-device in the hardware dashboard to display Wi-Fi link status.</li>
        <li><code>POST_NOTIFICATIONS</code> (optional): only used if you enable local notifications for new device launches.</li>
      </ul>

      <h3>5. Third-Party Services &amp; Children's Privacy</h3>
      <p>TechCore X does not include third-party advertising SDKs or tracking/analytics tools, and does not collect information from children under 13.</p>

      <h3>6. Changes to This Policy</h3>
      <p>If app features change in the future, this page will be updated with a revised effective date.</p>

      <h3>7. Contact</h3>
      <p><strong>TechCore X</strong> is developed by <strong>DevCoreX / MrCountryVenezuela</strong>. If you have any questions, feedback, or inquiries regarding this Privacy Policy, please contact us at: <a href="mailto:devcorexofficial@gmail.com" style="color: var(--accent); font-weight: 600;">devcorexofficial@gmail.com</a>.</p>
    </section>

    <footer>
      TechCore X • v1.0.0 &nbsp;|&nbsp; DevCoreX / MrCountryVenezuela &nbsp;|&nbsp; <a href="mailto:devcorexofficial@gmail.com" style="color: var(--muted);">devcorexofficial@gmail.com</a>
    </footer>
  </main>
</body>
</html>`;
}
