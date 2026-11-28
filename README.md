# Swasthya Voice Saathi

Build a Voice-Based Health Assistant – Swasthya Voice



Create a simple, mobile-friendly app called Swasthya Voice for people in India who need basic health information. The app should mainly work through voice, not typing.



1. Your users, languages and accents



The app is for elderly people, farmers, women and people living in rural areas. Some users may not know English or may not be comfortable reading or typing.



Support three languages:



- Telugu, including different Telangana and Andhra accents.

- Hindi, including common regional accents.

- Tamil, including common regional accents.



The user should be able to select their preferred language when opening the app.



2. Voice flow – Step by step



Step 1: Welcome screen



Show the app name "Swasthya Voice" with a large microphone button and three language options: Telugu, Hindi and Tamil.



The app should say: "Welcome to Swasthya Voice. Please select your language."



Step 2: Select language



The user selects Telugu, Hindi or Tamil. The app confirms the selection in that language.



Step 3: Ask a health question



Show a large microphone button with the message "Tap and speak your health question."



The user may say: "I have a headache. What should I do?"



The app listens and converts the speech into text. Display the recognized question on the screen.



Step 4: Confirm the question



The app says: "This is what I understood. Is this correct?"



Show two buttons: "Yes" and "Speak Again". If the user selects "Yes", continue. If they select "Speak Again", listen again.



Step 5: Give an answer



Give a short, simple answer in the selected language. Read the answer aloud and also display it as text.



For example: "A headache can happen for different reasons. Drink enough water and rest. If it is severe or continues, contact a doctor."



Step 6: Continue or stop



Show two buttons: "Ask Another Question" and "Exit". If the user asks another question, repeat the voice flow.



3. What the product should say or show



Use simple everyday words instead of difficult medical terms. Use large buttons, clear text and easy-to-understand voice responses. The app should not diagnose diseases or prescribe medicines. For serious symptoms, it must advise the user to seek medical help immediately.



4. When things go wrong



- Background noise: If the app cannot hear clearly, say: "Sorry, I cannot hear you clearly. Please move to a quieter place and try again."

- Different accents: Try to understand regional accents. If speech is unclear, ask the user to repeat slowly.

- Mixed languages: If the user speaks a mixture of Telugu and English, Hindi and English, or Tamil and English, try to understand the complete question and reply in the selected language.

- Misheard words: Show the recognized text and ask the user to confirm before giving an answer.

- No speech detected: Say: "I could not hear anything. Please tap the microphone and speak again."

- Internet or microphone problem: Show a simple error message and tell the user to check the internet connection or microphone permission.



Build a working prototype with voice input, speech-to-text, text-to-speech, language selection and a simple, user-friendly design. Make it easy for people with limited reading and typing skills to use.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/430a79ed-e840-4387-a7ed-a7d740e7c15d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
