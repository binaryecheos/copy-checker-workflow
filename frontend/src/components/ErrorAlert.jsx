import React from 'react'

function ErrorAlert({ message, onClose }) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start">
      <div className="flex-1">
        <h3 className="text-sm font-medium text-red-800">Error</h3>
        <p className="text-sm text-red-700 mt-1">{message}</p>
      </div>
      <button
        onClick={onClose}
        className="text-red-400 hover:text-red-600 ml-3"
      >
        ✕
      </button>
    </div>
  )
}

export default ErrorAlert
