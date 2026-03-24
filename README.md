# Smart.Agri - deploy rápido en Vercel

## 1) Instalar
```bash
npm install
```

## 2) Correr local
```bash
npm run dev
```

## 3) Subir a Vercel
- Crear un repo nuevo en GitHub
- Subir esta carpeta completa
- Entrar a Vercel
- Importar el repo
- Framework: Next.js
- Deploy

## Variables / próximos pasos
Hoy esta versión usa localStorage para simular la bolsa de datos.
Próximo nivel recomendado:
- Supabase / Firebase para persistencia real
- Storage para imágenes
- Webhook Make / n8n para alimentar IA externa
- WhatsApp Business API
- Checkout real

## Estructura principal
- `app/page.tsx`: pantalla principal
- `components/ui/*`: componentes base mínimos
- `app/globals.css`: estilos globales

## Nota
Esta exportación está pensada para que Diógenes la pueda subir y seguir iterando rápido.
