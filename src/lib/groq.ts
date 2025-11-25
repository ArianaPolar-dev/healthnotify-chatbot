import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true
});

export async function getAIResponse(
  userMessage: string, 
  conversationHistory: Array<{role: string, content: string}>
) {
  try {
    // Construir mensajes de forma simple y limpia
    const messages: any[] = [
      {
        role: "system",
        content: "Eres HealthNotify, asistente médico virtual de una clínica. Ayudas con: agendar citas, consultar síntomas (sin diagnosticar), informar precios y horarios. Especialidades: Medicina General, Cardiología, Pediatría, Dermatología, Ginecología, Traumatología, Psicología, Nutrición, Neurología, Endocrinología. Horarios: Lun-Vie 8AM-8PM, Sáb 9AM-2PM. Precios: General $30, Especialidades $50-80, Pediatría $40. Ubicación: Av. Principal 123. Tel: (555) 123-4567. Sé profesional, empático y conciso (máximo 4 oraciones)."
      }
    ];

    // Agregar historial solo si existe y es válido
    if (Array.isArray(conversationHistory) && conversationHistory.length > 0) {
      const recentHistory = conversationHistory.slice(-6); // Últimas 3 interacciones
      
      for (const msg of recentHistory) {
        if (msg && msg.role && msg.content && typeof msg.content === 'string') {
          const role = msg.role === 'user' ? 'user' : 'assistant';
          const content = msg.content.trim();
          
          if (content.length > 0 && content.length < 2000) {
            messages.push({ role, content });
          }
        }
      }
    }

    // Agregar mensaje del usuario
    messages.push({
      role: "user",
      content: userMessage.trim().substring(0, 1000) // Limitar longitud
    });

    console.log('📤 Enviando a Groq:', messages.length, 'mensajes');

    const response = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant", // Modelo más ligero y estable
      messages: messages,
      temperature: 0.7,
      max_tokens: 300,
      top_p: 1,
      stream: false
    });

    const content = response.choices[0]?.message?.content;
    
    if (!content || content.trim().length === 0) {
      throw new Error('Respuesta vacía');
    }

    console.log('✅ Respuesta recibida:', content.substring(0, 100));
    return content.trim();

  } catch (error: any) {
    console.error('❌ Error Groq:', error);
    
    const errorMsg = error?.message || '';
    const status = error?.status || 0;

    // Errores específicos
    if (status === 401) {
      return '⚠️ Error de autenticación. Verifica tu API key de Groq en el archivo .env';
    }
    
    if (status === 429) {
      return '⏳ Has alcanzado el límite de uso gratuito. Espera 1 minuto e intenta de nuevo.';
    }
    
    if (status === 400 || errorMsg.includes('400')) {
      return '⚠️ Error procesando tu mensaje. Intenta reformular tu pregunta de forma más simple.';
    }

    if (errorMsg.includes('fetch') || errorMsg.includes('network')) {
      return '🌐 Error de conexión. Verifica tu internet y reintenta.';
    }

    // Error genérico
    return 'Disculpa, hay un problema técnico temporal. ¿Puedes intentar de nuevo o llamar al (555) 123-4567?';
  }
}
