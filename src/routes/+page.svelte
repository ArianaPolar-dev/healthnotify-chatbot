<script lang="ts">
  import { onMount } from 'svelte';
  import { getAIResponse } from '$lib/groq';
  
  type Message = {
    id: number;
    text: string;
    sender: 'user' | 'bot';
    timestamp: Date;
  };

  let messages = $state<Message[]>([
    {
      id: 1,
      text: '¡Hola! 👋 Soy HealthNotify, tu asistente médico virtual. ¿En qué puedo ayudarte hoy?\n\nPuedo ayudarte a:\n• 📅 Agendar citas\n• 🩺 Consultar síntomas\n• 💰 Informar sobre precios\n• ⏰ Horarios y ubicación',
      sender: 'bot',
      timestamp: new Date()
    }
  ]);

  let input = $state('');
  let isTyping = $state(false);
  let showDashboard = $state(false);
  let messagesContainer: HTMLDivElement;
  let conversationHistory = $state<Array<{role: string, content: string}>>([]);

  const stats = {
    totalConversations: 847,
    appointmentsBooked: 312,
    questionsAnswered: 1205,
    timeSaved: 156,
    avgResponseTime: 2.3,
    satisfactionRate: 94.8
  };

  const chartData = [
    { month: 'Ene', citas: 42, consultas: 156 },
    { month: 'Feb', citas: 38, consultas: 142 },
    { month: 'Mar', citas: 51, consultas: 189 },
    { month: 'Abr', citas: 47, consultas: 178 },
    { month: 'May', citas: 62, consultas: 215 },
    { month: 'Jun', citas: 72, consultas: 325 }
  ];

  function scrollToBottom() {
    setTimeout(() => {
      if (messagesContainer) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
      }
    }, 100);
  }

  async function sendMessage() {
  if (!input.trim()) return;

  const userMessage: Message = {
    id: messages.length + 1,
    text: input,
    sender: 'user',
    timestamp: new Date()
  };

  messages = [...messages, userMessage];
  const userInput = input.trim();
  input = '';
  isTyping = true;
  scrollToBottom();

  try {
    // Llamar a la IA
    const aiResponse = await getAIResponse(userInput, conversationHistory);
    
    // Agregar al historial DESPUÉS de recibir respuesta exitosa
    conversationHistory.push({ role: 'user', content: userInput });
    conversationHistory.push({ role: 'assistant', content: aiResponse });
    
    // Mantener solo últimas 8 interacciones
    if (conversationHistory.length > 16) {
      conversationHistory = conversationHistory.slice(-16);
    }

    const botMessage: Message = {
      id: messages.length + 1,
      text: aiResponse,
      sender: 'bot',
      timestamp: new Date()
    };

    messages = [...messages, botMessage];

  } catch (error) {
    console.error('Error:', error);
    
    const errorMessage: Message = {
      id: messages.length + 1,
      text: 'Lo siento, hubo un error. Por favor intenta de nuevo.',
      sender: 'bot',
      timestamp: new Date()
    };
    
    messages = [...messages, errorMessage];
  } finally {
    isTyping = false;
    scrollToBottom();
  }
}

  function handleKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  function formatTime(date: Date): string {
    return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  }

  async function quickMessage(msg: string) {
    input = msg;
    await sendMessage();
  }

  onMount(() => {
    scrollToBottom();
  });
</script>

<svelte:head>
  <title>HealthNotify - Asistente Médico Virtual</title>
</svelte:head>

<div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
  <header class="bg-white shadow-sm border-b border-gray-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-gradient-to-br from-blue-500 to-green-500 rounded-lg flex items-center justify-center">
            <span class="text-white text-xl font-bold">H</span>
          </div>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">HealthNotify</h1>
            <p class="text-sm text-gray-600">Asistente Médico Virtual 24/7 con IA</p>
          </div>
        </div>
        <button
          onclick={() => showDashboard = !showDashboard}
          class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
        >
          {showDashboard ? '💬 Chat' : '📊 Dashboard'}
        </button>
      </div>
    </div>
  </header>

  {#if !showDashboard}
    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div
          bind:this={messagesContainer}
          class="h-[500px] overflow-y-auto p-6 space-y-4 bg-gray-50"
        >
          {#each messages as message (message.id)}
            <div class="flex {message.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in">
              <div class="flex gap-3 max-w-[80%] {message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}">
                <div class="flex-shrink-0 w-8 h-8 rounded-full {message.sender === 'user' ? 'bg-blue-500' : 'bg-gradient-to-br from-green-400 to-green-600'} flex items-center justify-center text-white font-semibold text-sm">
                  {message.sender === 'user' ? 'TÚ' : 'HN'}
                </div>
                <div>
                  <div class="px-4 py-3 rounded-2xl {message.sender === 'user' ? 'bg-blue-500 text-white' : 'bg-white border border-gray-200 text-gray-800'} shadow-sm whitespace-pre-line">
                    {message.text}
                  </div>
                  <p class="text-xs text-gray-500 mt-1 {message.sender === 'user' ? 'text-right' : 'text-left'}">
                    {formatTime(message.timestamp)}
                  </p>
                </div>
              </div>
            </div>
          {/each}

          {#if isTyping}
            <div class="flex justify-start animate-fade-in">
              <div class="flex gap-3 max-w-[80%]">
                <div class="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-semibold text-sm">
                  HN
                </div>
                <div class="px-4 py-3 rounded-2xl bg-white border border-gray-200 shadow-sm">
                  <div class="flex gap-1">
                    <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
                    <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
                    <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
                  </div>
                </div>
              </div>
            </div>
          {/if}
        </div>

        <div class="p-4 bg-white border-t border-gray-200">
          <div class="flex gap-3">
            <input
              type="text"
              bind:value={input}
              onkeydown={handleKeyPress}
              placeholder="Escribe tu mensaje..."
              class="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onclick={sendMessage}
              disabled={!input.trim()}
              class="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              Enviar
            </button>
          </div>
        </div>
      </div>

      <div class="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          onclick={() => quickMessage('¿Cuáles son sus precios?')}
          class="px-4 py-3 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow text-sm font-medium text-gray-700 border border-gray-200"
        >
          💰 Ver Precios
        </button>
        <button
          onclick={() => quickMessage('Quiero agendar una cita')}
          class="px-4 py-3 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow text-sm font-medium text-gray-700 border border-gray-200"
        >
          📅 Agendar Cita
        </button>
        <button
          onclick={() => quickMessage('¿Qué especialidades tienen?')}
          class="px-4 py-3 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow text-sm font-medium text-gray-700 border border-gray-200"
        >
          🩺 Especialidades
        </button>
        <button
          onclick={() => quickMessage('Tengo fiebre y dolor de cabeza')}
          class="px-4 py-3 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow text-sm font-medium text-gray-700 border border-gray-200"
        >
          🤒 Síntomas
        </button>
      </div>
    </main>
  {:else}
    <!-- Dashboard (mantén el código del dashboard anterior) -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 class="text-3xl font-bold text-gray-900 mb-8">Panel de Estadísticas</h2>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Conversaciones Totales</p>
              <p class="text-3xl font-bold text-gray-900 mt-2">{stats.totalConversations}</p>
            </div>
            <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <span class="text-2xl">💬</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Citas Agendadas</p>
              <p class="text-3xl font-bold text-green-600 mt-2">{stats.appointmentsBooked}</p>
            </div>
            <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <span class="text-2xl">✅</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Preguntas Respondidas</p>
              <p class="text-3xl font-bold text-purple-600 mt-2">{stats.questionsAnswered}</p>
            </div>
            <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <span class="text-2xl">❓</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Tiempo Ahorrado</p>
              <p class="text-3xl font-bold text-orange-600 mt-2">{stats.timeSaved}h</p>
            </div>
            <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <span class="text-2xl">⏱️</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Tiempo de Respuesta</p>
              <p class="text-3xl font-bold text-cyan-600 mt-2">{stats.avgResponseTime}s</p>
            </div>
            <div class="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center">
              <span class="text-2xl">⚡</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Satisfacción</p>
              <p class="text-3xl font-bold text-green-600 mt-2">{stats.satisfactionRate}%</p>
            </div>
            <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <span class="text-2xl">⭐</span>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <h3 class="text-xl font-bold text-gray-900 mb-6">Rendimiento Mensual</h3>
        <div class="h-64">
          <svg class="w-full h-full" viewBox="0 0 800 300">
            {#each [0, 50, 100, 150, 200, 250, 300] as y}
              <line x1="50" y1={y} x2="750" y2={y} stroke="#e5e7eb" stroke-width="1" />
            {/each}

            {#each chartData as data, i}
              {@const x = 100 + i * 110}
              {@const barHeight = (data.citas / 80) * 250}
              <rect x={x} y={300 - barHeight} width="40" height={barHeight} fill="#3b82f6" rx="4" />
              <text x={x + 20} y={320} text-anchor="middle" class="text-xs fill-gray-600">{data.month}</text>
              <text x={x + 20} y={300 - barHeight - 5} text-anchor="middle" class="text-xs fill-blue-600 font-semibold">{data.citas}</text>
            {/each}

            {#each chartData as data, i}
              {@const x = 145 + i * 110}
              {@const barHeight = (data.consultas / 350) * 250}
              <rect x={x} y={300 - barHeight} width="40" height={barHeight} fill="#10b981" rx="4" />
              <text x={x + 20} y={300 - barHeight - 5} text-anchor="middle" class="text-xs fill-green-600 font-semibold">{data.consultas}</text>
            {/each}
          </svg>
        </div>
        <div class="flex justify-center gap-6 mt-4">
          <div class="flex items-center gap-2">
            <div class="w-4 h-4 bg-blue-500 rounded"></div>
            <span class="text-sm text-gray-600">Citas Agendadas</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-4 h-4 bg-green-500 rounded"></div>
            <span class="text-sm text-gray-600">Consultas Atendidas</span>
          </div>
        </div>
      </div>

      <div class="mt-8 bg-gradient-to-r from-blue-500 to-green-500 rounded-xl shadow-lg p-8 text-white">
        <h3 class="text-2xl font-bold mb-4">Impacto del Bot con IA</h3>
        <div class="grid md:grid-cols-3 gap-6">
          <div>
            <p class="text-3xl font-bold">{stats.appointmentsBooked}</p>
            <p class="text-blue-100 mt-1">Citas generadas automáticamente</p>
          </div>
          <div>
            <p class="text-3xl font-bold">{stats.timeSaved} horas</p>
            <p class="text-blue-100 mt-1">Tiempo administrativo ahorrado</p>
          </div>
          <div>
            <p class="text-3xl font-bold">${(stats.timeSaved * 15).toFixed(0)}</p>
            <p class="text-blue-100 mt-1">Valor económico generado</p>
          </div>
        </div>
      </div>
    </main>
  {/if}
</div>

<style>
  @keyframes fade-in {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .animate-fade-in {
    animation: fade-in 0.3s ease-out;
  }
</style>
