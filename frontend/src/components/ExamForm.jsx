import React, { useState } from 'react'

function ExamForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    class_: '10',
    subjects: [{ name: 'Physics', topics: ['Motion', 'Forces'], mcq: 10, subjective: 5 }],
    students: [],
  })

  const [currentSubject, setCurrentSubject] = useState({
    name: '',
    topics: [],
    mcq: 5,
    subjective: 3,
  })

  const [topicInput, setTopicInput] = useState('')

  const handleSubjectChange = (e) => {
    const { name, value } = e.target
    setCurrentSubject(prev => ({
      ...prev,
      [name]: isNaN(value) ? value : parseInt(value)
    }))
  }

  const addTopic = () => {
    if (topicInput.trim()) {
      setCurrentSubject(prev => ({
        ...prev,
        topics: [...prev.topics, topicInput.trim()]
      }))
      setTopicInput('')
    }
  }

  const removeTopic = (index) => {
    setCurrentSubject(prev => ({
      ...prev,
      topics: prev.topics.filter((_, i) => i !== index)
    }))
  }

  const addSubject = () => {
    if (currentSubject.name && currentSubject.topics.length > 0) {
      setFormData(prev => ({
        ...prev,
        subjects: [...prev.subjects, currentSubject]
      }))
      setCurrentSubject({
        name: '',
        topics: [],
        mcq: 5,
        subjective: 3,
      })
    }
  }

  const removeSubject = (index) => {
    setFormData(prev => ({
      ...prev,
      subjects: prev.subjects.filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (formData.subjects.length === 0) {
      alert('Please add at least one subject')
      return
    }
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Class
        </label>
        <select
          value={formData.class_}
          onChange={(e) => setFormData(prev => ({ ...prev, class_: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {['6', '7', '8', '9', '10', '11', '12'].map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="border-t pt-4">
        <h3 className="text-lg font-semibold mb-4 text-gray-900">Add Subject</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subject Name
            </label>
            <input
              type="text"
              name="name"
              value={currentSubject.name}
              onChange={handleSubjectChange}
              placeholder="e.g., Physics"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Topics (add one by one)
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTopic())}
                placeholder="e.g., Motion"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={addTopic}
                className="px-3 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {currentSubject.topics.map((topic, idx) => (
                <span key={idx} className="inline-flex items-center px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm">
                  {topic}
                  <button
                    type="button"
                    onClick={() => removeTopic(idx)}
                    className="ml-2 text-indigo-600 hover:text-indigo-800"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                MCQ Questions
              </label>
              <input
                type="number"
                name="mcq"
                min="1"
                value={currentSubject.mcq}
                onChange={handleSubjectChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subjective Questions
              </label>
              <input
                type="number"
                name="subjective"
                min="1"
                value={currentSubject.subjective}
                onChange={handleSubjectChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={addSubject}
            disabled={!currentSubject.name || currentSubject.topics.length === 0}
            className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400"
          >
            Add Subject
          </button>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium text-gray-900 mb-2">Selected Subjects</h3>
        <div className="space-y-2">
          {formData.subjects.map((subject, idx) => (
            <div key={idx} className="flex items-center justify-between bg-gray-50 p-3 rounded border border-gray-200">
              <div className="text-sm">
                <p className="font-medium">{subject.name}</p>
                <p className="text-gray-600 text-xs">{subject.topics.join(', ')} • {subject.mcq} MCQ • {subject.subjective} Subjective</p>
              </div>
              <button
                type="button"
                onClick={() => removeSubject(idx)}
                className="text-red-600 hover:text-red-800 font-bold"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || formData.subjects.length === 0}
        className="w-full px-4 py-3 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 disabled:bg-gray-400"
      >
        {loading ? 'Creating Exam...' : 'Create Exam'}
      </button>
    </form>
  )
}

export default ExamForm
