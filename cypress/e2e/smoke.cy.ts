describe('smoke', () => {
  it('loads home page', () => {
    cy.visit('/')
    cy.contains('h1', 'Nuxt SSR template')
    cy.contains('API degradation demo')
  })

  it('serves stale response with X-Degraded on API failure', () => {
    cy.request('/api/demo-proxy?upstream=/get').its('status').should('eq', 200)

    cy.request({
      url: '/api/demo-proxy?upstream=/get&fail=1',
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(200)
      expect(res.headers).to.have.property('x-degraded', 'true')
    })
  })
})

