document.addEventListener('DOMContentLoaded', () => {
    const root = document.getElementById('root');

    // Função para criar a interface da aplicação
    function createUI() {
        const uiHTML = `
            <div class="p-8">
                <div class="text-center mb-10">
                    <img src="https://public-frontend-cos.metadl.com/mgx/img/favicon.png" alt="Owl Buddy Logo" class="mx-auto h-24 w-auto mb-4" />
                    <h1 class="text-4xl font-bold font-rounded text-red-600">Owl Buddy</h1>
                    <p class="text-xl text-gray-700">Your Intelligent Study Companion</p>
                    <p class="mt-4 text-md text-gray-600 max-w-2xl mx-auto">
                        Transform your study notes into vibrant, interactive flashcards with the help of your wise owl friend!
                    </p>
                </div>

                <div class="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                    <h2 class="text-2xl font-bold mb-4">Paste your study notes here</h2>
                    <textarea 
                        id="notes-input" 
                        class="w-full h-48 p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                        placeholder="Paste or type your study notes here... Owl Buddy will automatically generate flashcards to help you memorize them."
                    ></textarea>
                    <button 
                        id="generate-button"
                        class="mt-4 w-full py-3 px-6 rounded-full font-bold text-white btn-vibrant transition-transform transform hover:scale-105"
                    >
                        Generate Flashcards
                    </button>
                </div>

                <div id="flashcard-container" class="mt-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    <p class="text-center text-gray-500 col-span-full">Your flashcards will appear here.</p>
                </div>

                <div id="loading-spinner" class="hidden text-center mt-8">
                    <div class="animate-spin h-10 w-10 border-4 border-red-500 rounded-full border-t-transparent mx-auto"></div>
                    <p class="mt-2 text-gray-500">Generating flashcards...</p>
                </div>

                <div id="error-message" class="hidden text-center mt-8 text-red-500 font-bold"></div>
            </div>
        `;
        root.innerHTML = uiHTML;
    }

    createUI();

    // Selecionar elementos DOM após a criação
    const generateButton = document.getElementById('generate-button');
    const notesInput = document.getElementById('notes-input');
    const flashcardContainer = document.getElementById('flashcard-container');
    const loadingSpinner = document.getElementById('loading-spinner');
    const errorMessage = document.getElementById('error-message');

    // Adicionar o evento de clique no botão de geração
    generateButton.addEventListener('click', async () => {
        const studyNotes = notesInput.value;
        if (!studyNotes) {
            errorMessage.textContent = "Please paste some notes to generate flashcards.";
            errorMessage.classList.remove('hidden');
            return;
        }

        // Limpa a tela e mostra o spinner de carregamento
        flashcardContainer.innerHTML = '';
        errorMessage.classList.add('hidden');
        loadingSpinner.classList.remove('hidden');

        try {
            // Conecta com o backend Flask (garanta que o servidor Flask esteja em execução)
            const response = await fetch('http://127.0.0.1:5000/generate-flashcards', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text: studyNotes }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to generate flashcards.');
            }

            const data = await response.json();
            const flashcards = data.flashcards;

            if (flashcards.length === 0) {
                flashcardContainer.innerHTML = '<p class="text-center text-gray-500 col-span-full">No flashcards were generated. Please try again with different notes.</p>';
            } else {
                displayFlashcards(flashcards);
            }

        } catch (error) {
            errorMessage.textContent = error.message;
            errorMessage.classList.remove('hidden');
        } finally {
            loadingSpinner.classList.add('hidden');
        }
    });

    // Função para exibir os flashcards na interface
    function displayFlashcards(flashcards) {
        flashcards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'flashcard-enhanced rounded-xl p-6 shadow-md transition-transform transform-style-preserve-3d backface-hidden cursor-pointer';
            cardElement.innerHTML = `
                <div class="relative w-full h-full">
                    <div class="flashcard-front absolute w-full h-full backface-hidden">
                        <h3 class="text-xl font-bold text-red-600 mb-2">Question:</h3>
                        <p class="text-gray-800 text-lg">${card.question}</p>
                    </div>
                    <div class="flashcard-back absolute w-full h-full backface-hidden rotate-y-180">
                        <h3 class="text-xl font-bold text-red-600 mb-2">Answer:</h3>
                        <p class="text-gray-800 text-lg">${card.answer}</p>
                    </div>
                </div>
            `;
            flashcardContainer.appendChild(cardElement);

            cardElement.addEventListener('click', () => {
                cardElement.classList.toggle('rotate-y-180');
            });
        });
    }
});