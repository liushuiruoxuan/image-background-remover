import { useState, useRef } from 'react'

function App() {
  const [image, setImage] = useState<string | null>(null)
  const [result, setResult] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError('图片大小不能超过 10MB')
        return
      }
      const reader = new FileReader()
      reader.onload = (e) => {
        setImage(e.target?.result as string)
        setResult(null)
        setError(null)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveBackground = async () => {
    if (!image) return
    
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(image)
      const blob = await response.blob()
      
      const formData = new FormData()
      formData.append('image_file', blob, 'image.png')
      formData.append('format', 'png')
      
      // TODO: 替换为实际的 API Key
      const apiResponse = await fetch('https://api.remove.bg/v1.0/removebg', {
        method: 'POST',
        headers: {
          'X-Api-Key': 'YOUR_API_KEY_HERE',
        },
        body: formData,
      })
      
      if (!apiResponse.ok) {
        throw new Error('API 请求失败')
      }
      
      const resultBlob = await apiResponse.blob()
      const resultUrl = URL.createObjectURL(resultBlob)
      setResult(resultUrl)
    } catch (err) {
      setError('处理失败，请稍后重试')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = () => {
    if (!result) return
    const link = document.createElement('a')
    link.href = result
    link.download = 'removed-bg.png'
    link.click()
  }

  const handleReset = () => {
    setImage(null)
    setResult(null)
    setError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white/10 backdrop-blur-md rounded-2xl p-8 shadow-2xl">
        <h1 className="text-4xl font-bold text-white text-center mb-2">
          🖼️ Image Background Remover
        </h1>
        <p className="text-white/70 text-center mb-8">
          一键去除图片背景，支持 PNG 透明输出
        </p>

        {!image ? (
          <div 
            className="border-2 border-dashed border-white/30 rounded-xl p-12 text-center cursor-pointer hover:border-white/50 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="text-6xl mb-4">📁</div>
            <p className="text-white/80 text-lg mb-2">点击上传图片</p>
            <p className="text-white/50 text-sm">支持 JPG、PNG，最大 10MB</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-white/70 text-sm text-center">原图</p>
                <div className="bg-white/10 rounded-lg p-2">
                  <img src={image} alt="Original" className="w-full rounded-lg" />
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-white/70 text-sm text-center">结果</p>
                <div className="bg-white/10 rounded-lg p-2">
                  {result ? (
                    <img src={result} alt="Result" className="w-full rounded-lg" />
                  ) : (
                    <div className="aspect-square flex items-center justify-center bg-white/5 rounded-lg">
                      <span className="text-white/30">等待处理</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 text-red-200 text-center">
                {error}
              </div>
            )}

            <div className="flex gap-4 justify-center">
              {!result ? (
                <button
                  onClick={handleRemoveBackground}
                  disabled={loading}
                  className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {loading ? '处理中...' : '✨ 去除背景'}
                </button>
              ) : (
                <button
                  onClick={handleDownload}
                  className="px-8 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-all"
                >
                  ⬇️ 下载结果
                </button>
              )}
              <button
                onClick={handleReset}
                className="px-8 py-3 bg-white/20 text-white font-semibold rounded-lg hover:bg-white/30 transition-all"
              >
                🔄 重置
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App