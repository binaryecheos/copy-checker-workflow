import React, { useState, useCallback } from 'react'
import axios from 'axios'
import ExamForm from './components/ExamForm'
import ResultsDisplay from './components/ResultsDisplay'
import ErrorAlert from './components/ErrorAlert'

function App() {
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:10000'
  const apiKey = import.meta.env.VITE_API_KEY || 'test-key'

  const handleSubmit = useCallback(async (formData) => {
    setError(null)
    setLoading(true)
    try {
      const response = await axios.post(`${apiUrl}/exam/start`, formData, {
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json',
        },
      })
      setResult(response.data)
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.message || 'Failed to create exam'
      setError(errorMsg)
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }, [apiUrl, apiKey])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">n8n Exam Orchestrator</h1>
          <p className="text-gray-600 mt-2">Generate and manage mock exams instantly</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {error && <ErrorAlert message={error} onClose={() => setError(null)} />}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <ExamForm onSubmit={handleSubmit} loading={loading} />
          </div>

          <div>
            {result && <ResultsDisplay result={result} />}
            {loading && (
              <div className="bg-white rounded-lg shadow p-6 flex items-center justify-center">
                <div className="text-center">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                  <p className="mt-4 text-gray-600">Creating exam...</p>
                </div>
              </div>
            )}
            {!result && !loading && (
              <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                <p>Fill the form and submit to create an exam</p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">How It Works</h2>
          <ol className="space-y-3 text-gray-700">
            <li className="flex items-start">
              <span className="flex items-center justify-center h-6 w-6 rounded-full bg-indigo-600 text-white text-sm font-semibold mr-3">1</span>
              <span>Fill out the exam details (class, subjects, topics)</span>
            </li>
            <li className="flex items-start">
              <span className="flex items-center justify-center h-6 w-6 rounded-full bg-indigo-600 text-white text-sm font-semibold mr-3">2</span>
              <span>Submit to the backend API which queues the job</span>
            </li>
            <li className="flex items-start">
              <span className="flex items-center justify-center h-6 w-6 rounded-full bg-indigo-600 text-white text-sm font-semibold mr-3">3</span>
              <span>Dispatcher polls Redis queue and forwards to n8n</span>
            </li>
            <li className="flex items-start">
              <span className="flex items-center justify-center h-6 w-6 rounded-full bg-indigo-600 text-white text-sm font-semibold mr-3">4</span>
              <span>n8n orchestrates LLM for content, OCR for copy checking</span>
            </li>
            <li className="flex items-start">
              <span className="flex items-center justify-center h-6 w-6 rounded-full bg-indigo-600 text-white text-sm font-semibold mr-3">5</span>
              <span>Results stored and available for retrieval</span>
            </li>
          </ol>
        </div>
      </main>

      <footer className="bg-gray-800 text-white mt-12 py-6">
        <div className="max-w-4xl mx-auto px-4 text-center text-sm">
          <p>n8n Exam Orchestrator | Powered by FastAPI, Redis, and n8n</p>
        </div>
      </footer>
    </div>
  )
}

export default App
