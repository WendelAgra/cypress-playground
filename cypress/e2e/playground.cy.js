describe('Cypress Playground', () => {
  beforeEach(() => {
    const now = new Date(Date.UTC(2024, 3, 15))
    cy.clock(now)
    cy.visit('https://cypress-playground.s3.eu-central-1.amazonaws.com/index.html')
  })

  it('exibe um banner promocional', () => {
    cy.get('#promotional-banner').should('be.visible')
  })

  it('clica no botão Subscribe e mostra uma mensagem de sucesso', () => {
    cy.contains('button', 'Subscribe').click()

    cy.contains(
      '#success',
      "You've been successfully subscribed to our newsletter."
    ).should('be.visible')
  })

  it('digita em um campo de assinatura e valida se está assinado', () => {
    cy.get('#signature-textarea').type('Wendel')

    cy.contains('#signature', 'Wendel').should('be.visible')
  })

  it('digita no campo de assinatura, marca e desmarca o checkbox de pré-visualização', () => {
    cy.get('#signature-textarea-with-checkbox').type('Wendel')
    cy.get('#signature-checkbox').check()

    cy.contains('#signature-triggered-by-check', 'Wendel').should('be.visible')

    cy.get('#signature-checkbox').uncheck()

    cy.contains('#signature-triggered-by-check', 'Wendel').should('not.exist')
  })

  it('marca os dois rádios possíveis e valida se está "ligado" ou "desligado"', () => {
    cy.contains('#on-off', 'ON').should('be.visible')

    cy.get('#off').check()

    cy.contains('#on-off', 'OFF').should('be.visible')
    cy.contains('#on-off', 'ON').should('not.exist')

    cy.get('#on').check()

    cy.contains('#on-off', 'ON').should('be.visible')
    cy.contains('#on-off', 'OFF').should('not.exist')
  })

  it('seleciona um tipo via campo dropdown e valida a seleção', () => {
    cy.contains('p', "You haven't selected a type yet.").should('be.visible')

    cy.get('#selection-type').select(3)

    cy.contains('p', "You've selected: VIP").should('be.visible')
  })

  it('seleciona múltiplas frutas via dropdown e valida a seleção', () => {
    cy.contains('p', "You haven't selected any fruit yet.").should('be.visible')

    cy.get('#fruit').select(['apple', 'banana', 'cherry'])

    cy.contains('p', "You've selected the following fruits: apple, banana, cherry")
      .should('be.visible')
  })

  it('faz upload de um arquivo e valida o nome exibido', () => {
    cy.get('input[type="file"]').selectFile('./cypress/fixtures/example.json')

    cy.contains(
      'p',
      'The following file has been selected for upload: example.json'
    ).should('be.visible')
  })

  it('clica em um botão e dispara uma requisição real', () => {
    cy.intercept('GET', 'https://jsonplaceholder.typicode.com/todos/1')
      .as('getTodo')

    cy.contains('button', 'Get TODO').click()
    cy.wait('@getTodo')
      .its('response.statusCode')
      .should('be.equal', 200)

    cy.contains('li', 'TODO ID: 1').should('be.visible')
    cy.contains('li', 'Title: delectus aut autem').should('be.visible')
    cy.contains('li', 'Completed: false').should('be.visible')
    cy.contains('li', 'User ID: 1').should('be.visible')
  })

  it('clica em um botão e simula uma requisição com stub', () => {
    const todo = require('../fixtures/todo')

    cy.intercept(
      'GET',
      'https://jsonplaceholder.typicode.com/todos/1',
      { fixture: 'todo' }
    ).as('getTodo')

    cy.contains('button', 'Get TODO').click()

    cy.wait('@getTodo')
      .its('response.statusCode')
      .should('be.equal', 200)

    cy.contains('li', `TODO ID: ${todo.id}`).should('be.visible')
    cy.contains('li', `Title: ${todo.title}`).should('be.visible')
    cy.contains('li', `Completed: ${todo.completed}`).should('be.visible')
    cy.contains('li', `User ID: ${todo.userId}`).should('be.visible')
  })

  it('clica em um botão e simula uma falha da API', () => {
    cy.intercept(
      'GET',
      'https://jsonplaceholder.typicode.com/todos/1',
      { statusCode: 500 }
    ).as('serverFailure')

    cy.contains('button', 'Get TODO').click()

    cy.wait('@serverFailure')
      .its('response.statusCode')
      .should('be.equal', 500)

    cy.contains(
      'span',
      'Oops, something went wrong. Refresh the page and try again.'
    ).should('be.visible')
  })

  it('clica em um botão e simula uma falha de rede', () => {
    cy.intercept(
      'GET',
      'https://jsonplaceholder.typicode.com/todos/1',
      { forceNetworkError: true }
    ).as('networkError')

    cy.contains('button', 'Get TODO').click()

    cy.wait('@networkError')

    cy.contains(
      'span',
      'Oops, something went wrong. Check your internet connection, refresh the page, and try again.'
    ).should('be.visible')
  })

  it('faz uma requisição HTTP e valida o código de status retornado', () => {
    cy.request('GET', 'https://jsonplaceholder.typicode.com/todos/1')
      .its('status')
      .should('be.equal', 200)
  })

  Cypress._.times(10, index => {
    it(`seleciona o nível ${index + 1} de 10`, () => {
      cy.get('input[type="range"]')
        .invoke('val', index + 1)
        .trigger('change')

      cy.contains('p', `You're on level: ${index + 1}`).should('be.visible')
    })
  })

  it('seleciona uma data e valida se a data exibida está correta', () => {
    cy.get('#date').type('2025-10-29').blur()

    cy.contains(
      'p',
      "The date you've selected is: 2025-10-29"
    ).should('be.visible')
  })

  it('digita uma senha a partir de uma variável protegida sem exibi-la no log', () => {
    cy.get('#password')
      .type(Cypress.env('password'), { log: false })

    cy.get('#show-password-checkbox').check()

    cy.get('#password-input input[type="password"]').should('not.exist')
    cy.get('#password-input input[type="text"]')
      .should('be.visible')
      .and('have.value', Cypress.env('password'))

    cy.get('#show-password-checkbox').uncheck()

    cy.get('#password-input input[type="password"]').should('be.visible')
    cy.get('#password-input input[type="text"]').should('not.exist')
  })

  it('conta a quantidade de animais em uma lista', () => {
    cy.get('ul#animals li').should('have.length', 5)
  })

  it('congela o relógio do navegador e valida a data exibida', () => {
    cy.contains('p', 'Current date: 2024-04-15').should('be.visible')
  })

  it('copia o código, digita, envia e valida a mensagem de sucesso', () => {
    cy.get('#timestamp')
      .then(element => {
        const code = element[0].innerText

        cy.get('#code').type(code)
        cy.contains('button', 'Submit').click()

        cy.contains("Congrats! You've entered the correct code.").should('be.visible')
      })
  })

  it('digita um código incorreto e valida a mensagem de erro', () => {
    cy.get('#code').type('1234567890')
    cy.contains('button', 'Submit').click()

    cy.contains("The provided code isn't correct. Please, try again.").should('be.visible')
  })

  it('baixa um arquivo, lê e valida o conteúdo', () => {
    cy.contains('a', 'Download a text file').click()

    cy.readFile('cypress/downloads/example.txt')
      .should('be.equal', 'Hello, World!')
  })
})
