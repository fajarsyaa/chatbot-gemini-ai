const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to chat
  appendMessage('user', userMessage);
  input.value = '';

  // Add thinking placeholder
  const thinkingMsg = appendMessage('bot', 'Thinking...');

  try {
    // Send message to backend
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        conversation: [
          { role: 'user', text: userMessage }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // Check if result exists
    if (!data.result) {
      throw new Error('No response received from server');
    }

    // Replace thinking message with actual response
    thinkingMsg.innerHTML = formatMarkdown(data.result);
  } catch (error) {
    console.error('Error:', error);
    thinkingMsg.textContent = 'Sorry, no response received.';
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  if (sender === 'bot') {
    msg.innerHTML = formatMarkdown(text);
  } else {
    msg.textContent = text;
  }
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

function formatMarkdown(text) {
  // Escape HTML special characters first
  text = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  
  // Replace **text** with <strong>text</strong> (bold)
  text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Replace *text* with <em>text</em> (italic) - but not ** patterns
  text = text.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em>$1</em>');
  
  // Replace double newlines with paragraph breaks
  text = text.replace(/\n\n/g, '</p><p>');
  
  // Replace single newlines with <br>
  text = text.replace(/\n/g, '<br>');
  
  // Replace bullet points: "*   " (asterisk + 3+ spaces) with list items
  text = text.replace(/\*\s{3,}([^\n]+)/g, '<li>$1</li>');
  
  // Wrap consecutive list items in <ul>
  text = text.replace(/(<li>.*?<\/li>)/s, '<ul>$1</ul>');
  
  // Wrap in paragraph if needed
  if (!text.startsWith('<')) {
    text = '<p>' + text + '</p>';
  }
  
  return text;
}
