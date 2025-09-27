
const chatBody = document.querySelector('.chatbot-body')
const messageInput = document.querySelector('.message-input');
const sendMessage = document.querySelector('#send-message');
const fileInput = document.querySelector("#file-input")
const uploadFile = document.querySelector("#file-upload")
const fileuploadWraper = document.querySelector(".file-upload-wraper")
const fileCanclebtn = document.querySelector("#file-cancle")

const apiKey = "AIzaSyDxdHyMH31frpIFaWZ6x_7xLwVg4HqzKH4"
const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey} `

const userData = {
    message: null,
    file: {
        data: null,
        mime_type: null,
    }
}

const createMessageElement = (message, classes) => {
    const div = document.createElement("div")
    div.classList.add("message", classes)
    div.innerHTML = message
    return div;
}


async function generateBotRes(incomigMessageDiv) {
    const messageElem = incomigMessageDiv.querySelector('.message-text')
    const requestOptions = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            contents: [{
                "parts": [
                    {
                        "text": userData.message
                    },
                    ...(
                        userData.file.data ? [{ inline_data: userData.file }] :
                            []
                    )
                ]
            }]
        })
    }
    try {
        const response = await fetch(apiUrl, requestOptions)
        const data = await response.json()
        if (!response.ok) throw new Error(data.error.message)
        // console.log(data)
        const apiresponseText = data.candidates[0].content.parts[0].text.replace(/\*\*(.*?)\*\*/g, "$1").trim()
        messageElem.innerHTML = apiresponseText
    } catch (error) {
        messageElem.innerHTML = error.message
        messageElem.style.color = "red"
        console.error('Error:', error)
    }
    finally {
        userData.file = {}
    }
}


const handleOutgoingMessage = (e) => {
    e.preventDefault()
    userData.message = messageInput.value.trim()
    messageInput.value = ""
        fileuploadWraper.classList.remove("file-uploaded")


    const messageContent = ` <div class="message-text"></div>
                                ${userData.file.data ? `<img src="data:${userData.file.mime_type};base64,${userData.file.data}" class="attachment" />` : ''}`

    const outgoingMessageDiv = createMessageElement(messageContent, "user-message")
    outgoingMessageDiv.querySelector('.message-text').textContent = userData.message
    chatBody.appendChild(outgoingMessageDiv)
    chatBody.scrollTo({ top: chatBody.scrollHeight, behavior: 'smooth' })

    setTimeout(() => {
        const messageContent = ` <div class="message bot-message">
                <svg fill="#AD19AD" width="30px" height="30px" viewBox="0 -64 640 640"
                    xmlns="http://www.w3.org/2000/svg">
                    <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
                    <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
                    <g id="SVGRepo_iconCarrier">
                        <path
                            d="M32,224H64V416H32A31.96166,31.96166,0,0,1,0,384V256A31.96166,31.96166,0,0,1,32,224Zm512-48V448a64.06328,64.06328,0,0,1-64,64H160a64.06328,64.06328,0,0,1-64-64V176a79.974,79.974,0,0,1,80-80H288V32a32,32,0,0,1,64,0V96H464A79.974,79.974,0,0,1,544,176ZM264,256a40,40,0,1,0-40,40A39.997,39.997,0,0,0,264,256Zm-8,128H192v32h64Zm96,0H288v32h64ZM456,256a40,40,0,1,0-40,40A39.997,39.997,0,0,0,456,256Zm-8,128H384v32h64ZM640,256V384a31.96166,31.96166,0,0,1-32,32H576V224h32A31.96166,31.96166,0,0,1,640,256Z">
                        </path>
                    </g>
                </svg>
                <div class="message-text">
                    <div class="thinking-indicator">
                        <div class="dot"></div>
                        <div class="dot"></div>
                        <div class="dot"></div>
                    </div>
                </div>
            </div>`
        const incomigMessageDiv = createMessageElement(messageContent, "bot-message")
        chatBody.appendChild(incomigMessageDiv)
        chatBody.scrollTo({ top: chatBody.scrollHeight, behavior: 'smooth' })

        generateBotRes(incomigMessageDiv)
    }, 600);
}

messageInput.addEventListener('keydown', (e) => {
    const userMessage = e.target.value.trim();
    if (e.key === "Enter" && userMessage) {
        handleOutgoingMessage(e)
    }
})


sendMessage.addEventListener("click", (e) => {
    handleOutgoingMessage(e)
})

fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        fileuploadWraper.querySelector("img").src = e.target.result;
        fileuploadWraper.classList.add("file-uploaded")
        const fileContent = e.target.result.split(",")[1];

        userData.file = {
            data: fileContent,
            mime_type: file.type,
        }
        fileInput.value = ""
    }

    reader.readAsDataURL(file)
    // console.log(file);

})

uploadFile.addEventListener("click", () => {
    fileInput.click()
})


fileCanclebtn.addEventListener("click",()=>{
    userData.file={}
    fileuploadWraper.classList.remove("file-uploaded")
})


const picker = new EmojiMart.Picker({
    theme: "light",
    skinTonePosition: "none",
    previewPosition : "none",
    onEmojiSelect: (emoji) => {
      const { selectionStart: start, selectionEnd: end} = messageInput
      messageInput.setRangeText(emoji.native, start, end, "end");
      messageInput.focus()
    },
    onClickOutside: (e)=>{
        if(e.target.id === "emoji-picker"){
            document.body.classList.toggle('show-emoji-picker')
        }else{
            document.body.classList.remove('show-emoji-picker')

        }
    }

})

document.querySelector(".chat-form").appendChild(picker)



// generateText()