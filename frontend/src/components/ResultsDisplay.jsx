import React from 'react'

function ResultsDisplay({ result }) {
  if (!result) return null

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Exam Created Successfully! ✅</h3>
        <p className="text-gray-600">Your exam has been queued and is being processed by n8n</p>
      </div>

      <div className="space-y-4">
        <div className="bg-indigo-50 border border-indigo-200 rounded p-4">
          <p className="text-sm text-gray-600 mb-1">Exam ID</p>
          <p className="font-mono text-sm break-all text-gray-900">{result.exam_id}</p>
          <button
            onClick={() => navigator.clipboard.writeText(result.exam_id)}
            className="mt-2 text-xs text-indigo-600 hover:text-indigo-800"
          >
            Copy to clipboard
          </button>
        </div>

        <div className="bg-green-50 border border-green-200 rounded p-4">
          <p className="text-sm text-gray-600 mb-1">Status</p>
          <p className="text-green-700 font-medium">{result.status?.toUpperCase()}</p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded p-4">
          <p className="text-sm text-gray-600 mb-2">Next Steps</p>
          <ol className="text-sm text-gray-700 space-y-1 list-decimal list-inside">
            <li>Monitor n8n workflows for execution</li>
            <li>Check dispatcher logs for job forwarding</li>
            <li>View DLQ if any errors occur</li>
            <li>Retrieve results once processing completes</li>
          </ol>
        </div>

        <div className="text-xs text-gray-500 pt-4 border-t">
          <p>Created: {new Date().toLocaleString()}</p>
          <p>Bookmark this exam ID for later reference</p>
        </div>
      </div>
    </div>
  )
}

export default ResultsDisplay
