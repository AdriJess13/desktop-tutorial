# freellmpool: chuleta de comandos y configuración

Basado en el README oficial de [freellmpool](https://github.com/0xzr/freellmpool), versión 0.13.0.
freellmpool junta los niveles gratuitos de unos 23 proveedores de LLM detrás de un solo endpoint
compatible con OpenAI. Se puede usar como CLI, como librería de Python o como proxy local.

## 1. Instalación

```bash
pip install freellmpool          # o: pipx install freellmpool   (requiere Python 3.11+)
# o sin instalar nada, si tienes uv:
uvx freellmpool ask "hola"
```

Para comprobar que funciona (no hace falta ninguna API key, usa proveedores sin clave):

```bash
freellmpool ask --max-tokens 32 "Responde con una frase: freellmpool está listo."
freellmpool doctor               # chequeo local sin red: versión, rutas, proveedores, config
```

## 2. Configuración paso a paso

### Paso 1: ver qué tienes

```bash
freellmpool init --yes           # solo muestra lo que detecta y sugiere el siguiente paso (no modifica nada)
freellmpool providers            # proveedores configurados
freellmpool capacity status      # cuáles están sanos, con poca cuota o sin clave
```

### Paso 2: añadir API keys (opcional, pero desbloquea más modelos y más límite)

Sin clave ya funcionan **Pollinations**, **OVHcloud** y **Kilo Gateway** (LLM7 también funciona sin clave).
Las claves recomendadas para empezar (todas gratuitas):

| Proveedor     | Variable de entorno    | Dónde conseguirla                    |
|---------------|------------------------|--------------------------------------|
| Groq          | `GROQ_API_KEY`         | console.groq.com                     |
| OpenRouter    | `OPENROUTER_API_KEY`   | openrouter.ai (modelos `:free`)      |
| Google Gemini | `GEMINI_API_KEY`       | aistudio.google.com                  |
| NVIDIA NIM    | `NVIDIA_API_KEY`       | build.nvidia.com                     |
| Hugging Face  | `HF_TOKEN`             | huggingface.co/settings/tokens       |
| Cloudflare    | `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` | dash.cloudflare.com |

Otras: `CEREBRAS_API_KEY`, `REQUESTY_API_KEY`, `AION_API_KEY`, `MODELSCOPE_API_KEY`,
`SILICONFLOW_API_KEY`, `LLM7_API_KEY`, y Mistral, Cohere, SambaNova, Z.ai y Ollama Cloud.

Tienes tres formas de añadirlas:

```bash
# a) Asistente interactivo (la más fácil)
freellmpool keys checklist --target 5   # te dice qué claves añadir para tener 5 proveedores sanos
freellmpool keys add groq

# b) Variables de entorno (ponlas en ~/.bashrc o ~/.zshrc para que no se pierdan)
export GROQ_API_KEY="gsk_..."
export OPENROUTER_API_KEY="sk-or-..."
export GEMINI_API_KEY="..."

# c) Archivo de configuración ~/.config/freellmpool/config.toml (ver config.toml.example en el repo)
```

Después verifica:

```bash
freellmpool providers health     # manda una petición pequeña a cada proveedor y mide la latencia
freellmpool benchmark            # latencia y éxito por proveedor/modelo
```

### Paso 3: elegir el modo de enrutado (opcional)

```bash
export FREELLMPOOL_ROUTING=quality   # prompts difíciles al mejor modelo, los fáciles a modelos ligeros
# otras opciones: fast (el más rápido), fair (reparte la cuota), spread, legacy/model
export FREELLMPOOL_MODE=wise         # modo ahorro: respuestas más cortas y pide confirmación en llamadas masivas
export FREELLMPOOL_CACHE_TTL=3600    # activa la caché de respuestas (en segundos)
```

## 3. Resumen de todos los comandos

### Preguntar
| Comando | Qué hace |
|---|---|
| `freellmpool ask "texto"` | Pregunta a un modelo gratuito (elige el proveedor automáticamente) |
| `git diff \| freellmpool ask "escribe un commit"` | Le pasa la entrada por stdin |
| `freellmpool ask -m groq/openai/gpt-oss-20b "hi"` | Fija un modelo concreto |
| `freellmpool ask -p cerebras,groq "hi"` | Limita a ciertos proveedores |
| `freellmpool ask -m gpt-4o-mini "hi"` | Traduce nombres de OpenAI/Anthropic a un equivalente gratuito |
| `freellmpool ask --role coder "..."` | Usa un preset (`coder`, `critic`, `summarizer`, `cheap`, `fast`, `long-context`...) |
| `freellmpool roles` | Lista los roles disponibles |
| `freellmpool ask --second-opinion --opinions 3 "..."` | Pide opinión a varios modelos |
| `freellmpool tokenmax "..."` | Manda el prompt a muchos modelos a la vez y sintetiza (`--no-synthesize` para desactivarlo) |
| `freellmpool battle "..." --synthesize` | Comparación lado a lado |

### Proveedores, modelos y cuota
| Comando | Qué hace |
|---|---|
| `freellmpool providers` | Proveedores configurados |
| `freellmpool providers health` | Prueba en vivo cada proveedor |
| `freellmpool models` | Lista los ids `proveedor/modelo` |
| `freellmpool capacity status [--target N] [--refresh]` | Estado de capacidad: healthy / low_quota / exhausted / invalid_key / missing |
| `freellmpool quota-wise status` | Margen de cuota local y modo recomendado |
| `freellmpool keys checklist --target N` / `keys add <proveedor>` | Gestión de claves |
| `freellmpool benchmark` | Mide la latencia por proveedor |
| `freellmpool conformance run` / `conformance status --json` | Verifica streaming, tools, JSON, visión... |
| `freellmpool capability sync` / `capability status` | Puntuaciones de calidad (con `FREELLMPOOL_AA_API_KEY`) |
| `freellmpool catalog sync` | Actualiza el catálogo externo de proveedores |
| `freellmpool stats` | Tokens servidos gratis y ahorro estimado |
| `freellmpool badge -o badge.svg` (`--summary`) | Insignia SVG con tus estadísticas |
| `freellmpool doctor` | Diagnóstico local |

### Proxy compatible con OpenAI/Anthropic
| Comando | Qué hace |
|---|---|
| `freellmpool proxy [--port 8080] [--api-key X]` | Arranca `http://localhost:8080` (`/v1/chat/completions`, `/v1/messages`, `/v1/responses`, `/v1/embeddings`, `/v1/audio/transcriptions`, `/dashboard`, `/playground`) |
| `freellmpool playground --port 8080` | Comparador en el navegador |
| `freellmpool tailnet serve --port 8080` / `tailnet connect <ip>` | Sirve o consume el proxy a través de Tailscale |
| `freellmpool mcp` | Servidor MCP para Claude Desktop, Claude Code o Cursor |

### Agentes de código
| Comando | Qué hace |
|---|---|
| `freellmpool code <agente>` | Muestra la configuración en una línea (`claude`, `codex`, `aider`, `cline`, `continue`, `cursor`, `hermes`, `opencode`) |
| `freellmpool profile list` / `show <x>` / `install <x>` / `doctor <x> --dry-run` | Perfiles más completos (solo los imprimen, no tocan tu configuración) |
| `freellmpool init --yes --agent opencode` | Asistente orientado a un agente concreto |

### Modelos locales (LM Studio, Ollama, llama.cpp)
| Comando | Qué hace |
|---|---|
| `freellmpool local discover [--name lm_studio]` | Detecta runtimes en loopback (solo lectura) |
| `freellmpool local import --name lm_studio --yes` | Los añade, fuera del enrutado automático |
| `freellmpool local remove local_lm_studio --yes` | Deshace la importación |

### Recetas, cola de trabajos e informes
| Comando | Qué hace |
|---|---|
| `freellmpool recipe list` | Lista las recetas (`second-opinion`, `pr-review`, `repo-summary`...) |
| `freellmpool recipe run pr-review --input patch.diff` | Ejecuta una receta |
| `freellmpool jobs add --recipe pr-review --input patch.diff` | Encola un trabajo |
| `freellmpool jobs list` / `watch` / `run [--dry-run]` / `cancel <id>` | Gestiona la cola |
| `freellmpool report list` / `report last --markdown` | Informes |
| `freellmpool cost show <run-id>` | Coste o ahorro de una ejecución |

## 4. Integraciones habituales

**Cualquier app que hable con OpenAI:**
```bash
freellmpool proxy
export OPENAI_BASE_URL=http://localhost:8080/v1
export OPENAI_API_KEY=unused
```

**Claude Code con modelos gratuitos (experimental: texto y tools, sin visión):**
```bash
freellmpool proxy &
ANTHROPIC_BASE_URL=http://localhost:8080 \
ANTHROPIC_AUTH_TOKEN=dummy ANTHROPIC_API_KEY=dummy \
ANTHROPIC_MODEL=auto ANTHROPIC_SMALL_FAST_MODEL=auto \
CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY=1 \
claude
```

**Como servidor MCP en Claude Code** (para delegar subtareas a modelos gratuitos):
```bash
claude mcp add freellmpool -- freellmpool mcp
```

**Docker:**
```bash
docker volume create freellmpool-data
docker run --rm -p 127.0.0.1:8080:8080 \
  --volume freellmpool-data:/home/freellmpool/.config/freellmpool \
  --env GROQ_API_KEY ghcr.io/0xzr/freellmpool:0.13.0
```

**Python:**
```python
from freellmpool import Pool
pool = Pool.from_default_config()
print(pool.ask("Resume Hamlet en 20 palabras.").text)
```

## 5. Notas para Windows 11 (PowerShell / Terminal)

**"freellmpool no se reconoce como nombre de un cmdlet":** pip lo instaló, pero la carpeta
`Scripts` de Python no está en el PATH. Para encontrarla:

```powershell
python -c "import sysconfig; print(sysconfig.get_path('scripts'))"
```

Para añadirla al PATH de tu usuario (una sola vez; después cierra y vuelve a abrir la Terminal):

```powershell
$dir = python -c "import sysconfig; print(sysconfig.get_path('scripts'))"
[Environment]::SetEnvironmentVariable("Path", [Environment]::GetEnvironmentVariable("Path","User") + ";$dir", "User")
```

**Guardar las claves de forma permanente** (no las pegues en chats ni las subas al repo):

```powershell
$keys = "GEMINI_API_KEY","GROQ_API_KEY","OPENROUTER_API_KEY","MISTRAL_API_KEY"
foreach ($k in $keys) {
    $v = Read-Host "Pega tu $k (Enter para saltar)"
    if ($v) { [Environment]::SetEnvironmentVariable($k, $v.Trim(), "User") }
}
```

**Las líneas `export ...` que muestra el proxy son de Linux/Mac.** En PowerShell se escriben así:

```powershell
$env:OPENAI_BASE_URL = "http://127.0.0.1:8080/v1"
$env:OPENAI_API_KEY = "anything"
```

**Cómo leer `freellmpool providers health`:**
- `401`/`403`: la clave está mal.
- `404 ... no longer available`: la clave funciona, pero ese modelo concreto ya no existe. Mira
  `freellmpool models | Select-String gemini` y fija otro con `-m`.
- `429 rate_limited`: la clave funciona, pero has llegado al límite. Espera un rato.
- Si un proveedor falla, freellmpool pasa automáticamente al siguiente.

**PowerShell ISE** no lleva bien los procesos que se quedan abiertos: usa Terminal para `freellmpool proxy`.

## 6. Avisos importantes

- Si expones el proxy fuera de `127.0.0.1`, ponle siempre una clave (`--api-key` o `FREELLMPOOL_PROXY_KEY`).
- Los proveedores reciben tus prompts: no envíes datos sensibles.
- La cuota diaria local se reinicia a medianoche UTC y se guarda en `~/.config/freellmpool/quota.json`.
- Los niveles gratuitos cambian sin previo aviso; si un modelo deja de funcionar, ejecuta `freellmpool capacity status --refresh`.
