import { useState, useEffect, useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { nanoid } from 'nanoid'
import { 
  Link2, 
  QrCode, 
  Copy, 
  Check, 
  Download, 
  Upload, 
  X, 
  History,
  Trash2,
  ExternalLink,
  Sparkles,
  Sun,
  Moon,
  Square,
  Circle,
  Ban
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { toast } from 'sonner'
import './App.css'

// Types
interface ShortLink {
  id: string
  originalUrl: string
  shortCode: string
  createdAt: number
}

interface QRHistory {
  id: string
  url: string
  logo: string | null
  logoType: 'square' | 'circle' | 'none'
  createdAt: number
}

type LogoType = 'square' | 'circle' | 'none'

// Color constants
const COLORS = {
  dark: {
    bg: '#131313',
    card: '#1a1a1a',
    border: '#2a2a2a',
    text: '#f1f5fb',
    textMuted: '#9ca3af',
    textMuted2: '#6b7280',
    accent: '#3b82f6',
    accentHover: '#2563eb',
    accentLight: '#3b82f6',
  },
  light: {
    bg: '#f8fafc',
    card: '#ffffff',
    border: '#e2e8f0',
    text: '#1e293b',
    textMuted: '#64748b',
    textMuted2: '#94a3b8',
    accent: '#3b82f6',
    accentHover: '#2563eb',
    accentLight: '#3b82f6',
  }
}

function App() {
  // Dark Mode State
  const [isDark, setIsDark] = useState(true)
  const [logoType, setLogoType] = useState<LogoType>('none')

  // Short Link States
  const [url, setUrl] = useState('')
  const [shortLinks, setShortLinks] = useState<ShortLink[]>([])
  const [copiedId, setCopiedId] = useState<string | null>(null)

  // QR Code States
  const [qrUrl, setQrUrl] = useState('')
  const [logo, setLogo] = useState<string | null>(null)
  const [qrHistory, setQrHistory] = useState<QRHistory[]>([])
  const qrRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const colors = isDark ? COLORS.dark : COLORS.light

  // Load from localStorage on mount
  useEffect(() => {
    const savedLinks = localStorage.getItem('shortLinks')
    const savedQRHistory = localStorage.getItem('qrHistory')
    const savedDarkMode = localStorage.getItem('isDark')
    
    if (savedLinks) {
      setShortLinks(JSON.parse(savedLinks))
    }
    if (savedQRHistory) {
      setQrHistory(JSON.parse(savedQRHistory))
    }
    if (savedDarkMode !== null) {
      setIsDark(JSON.parse(savedDarkMode))
    }
  }, [])

  // Save to localStorage when data changes
  useEffect(() => {
    localStorage.setItem('shortLinks', JSON.stringify(shortLinks))
  }, [shortLinks])

  useEffect(() => {
    localStorage.setItem('qrHistory', JSON.stringify(qrHistory))
  }, [qrHistory])

  useEffect(() => {
    localStorage.setItem('isDark', JSON.stringify(isDark))
  }, [isDark])

  // Short Link Functions
  const generateShortLink = () => {
    if (!url.trim()) {
      toast.error('Please enter a URL')
      return
    }

    let processedUrl = url.trim()
    if (!processedUrl.startsWith('http://') && !processedUrl.startsWith('https://')) {
      processedUrl = 'https://' + processedUrl
    }

    const shortCode = nanoid(6)
    const newLink: ShortLink = {
      id: nanoid(),
      originalUrl: processedUrl,
      shortCode,
      createdAt: Date.now()
    }

    setShortLinks(prev => [newLink, ...prev])
    setUrl('')
    toast.success('Short link generated successfully!')
  }

  const copyToClipboard = (shortCode: string, id: string) => {
    const shortUrl = `${window.location.origin}/${shortCode}`
    navigator.clipboard.writeText(shortUrl)
    setCopiedId(id)
    toast.success('Copied to clipboard!')
    setTimeout(() => setCopiedId(null), 2000)
  }

  const deleteLink = (id: string) => {
    setShortLinks(prev => prev.filter(link => link.id !== id))
    toast.success('Link deleted')
  }

  const clearHistory = () => {
    setShortLinks([])
    toast.success('History cleared')
  }

  // QR Code Functions
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      setLogo(event.target?.result as string)
      setLogoType('square')
      toast.success('Logo uploaded successfully!')
    }
    reader.readAsDataURL(file)
  }

  const removeLogo = () => {
    setLogo(null)
    setLogoType('none')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const getImageSettings = () => {
    if (!logo || logoType === 'none') return undefined
    
    const size = logoType === 'circle' ? 45 : 50
    
    return {
      src: logo,
      height: size,
      width: size,
      excavate: true,
    }
  }

  const downloadQRCode = () => {
    if (!qrUrl.trim()) {
      toast.error('Please enter a URL first')
      return
    }

    const svg = qrRef.current?.querySelector('svg')
    if (!svg) return

    const svgData = new XMLSerializer().serializeToString(svg)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = new Image()
    img.onload = () => {
      canvas.width = img.width
      canvas.height = img.height
      ctx.drawImage(img, 0, 0)
      
      const pngFile = canvas.toDataURL('image/png')
      const downloadLink = document.createElement('a')
      downloadLink.download = `qrcode-${Date.now()}.png`
      downloadLink.href = pngFile
      downloadLink.click()
      
      // Save to history
      const newQR: QRHistory = {
        id: nanoid(),
        url: qrUrl,
        logo,
        logoType,
        createdAt: Date.now()
      }
      setQrHistory(prev => [newQR, ...prev].slice(0, 10))
      
      toast.success('QR code downloaded!')
    }
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData)
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div 
      className="min-h-screen font-sans transition-colors duration-300"
      style={{ backgroundColor: colors.bg, color: colors.text }}
    >
      {/* Header */}
      <header 
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-sm border-b transition-colors duration-300"
        style={{ 
          backgroundColor: `${colors.bg}95`, 
          borderColor: colors.border 
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div 
              className="w-10 h-10 rounded-lg flex items-center justify-center transition-colors duration-300"
              style={{ backgroundColor: colors.accent }}
            >
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-semibold font-serif">ShortLink & QR</span>
          </div>
          
          <div className="flex items-center gap-4">
            <nav className="hidden sm:flex items-center gap-6 text-sm transition-colors duration-300" style={{ color: colors.textMuted }}>
              <span 
                className="hover:opacity-80 transition-opacity cursor-pointer"
                style={{ color: colors.accent }}
              >
                Features
              </span>
              <span className="hover:opacity-80 transition-opacity cursor-pointer">How It Works</span>
              <span className="hover:opacity-80 transition-opacity cursor-pointer">About</span>
            </nav>
            
            {/* Dark/Light Mode Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsDark(!isDark)}
              className="rounded-full"
              style={{ color: colors.textMuted }}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Hero */}
          <div className="text-center mb-12 animate-fade-in">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold font-serif mb-4">
              Generate <span style={{ color: colors.accent }}>Short Links</span> & <span style={{ color: colors.accent }}>QR Codes</span>
            </h1>
            <p className="text-lg mx-auto max-w-2xl transition-colors duration-300" style={{ color: colors.textMuted }}>
              Create custom short URLs and branded QR codes with your logo in seconds. Simple, fast, and free.
            </p>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="shortlink" className="w-full">
            <TabsList 
              className="grid w-full max-w-md mx-auto grid-cols-2 mb-8 rounded-xl p-1 transition-colors duration-300"
              style={{ backgroundColor: colors.card, border: `1px solid ${colors.border}` }}
            >
              <TabsTrigger 
                value="shortlink" 
                className="flex items-center gap-2 rounded-lg transition-all duration-200 data-[state=active]:bg-blue-500 data-[state=active]:text-white"
                style={{ 
                  backgroundColor: 'transparent',
                  color: colors.textMuted,
                }}
              >
                <Link2 className="w-4 h-4" />
                Short Link
              </TabsTrigger>
              <TabsTrigger 
                value="qrcode"
                className="flex items-center gap-2 rounded-lg transition-all duration-200 data-[state=active]:bg-blue-500 data-[state=active]:text-white"
                style={{ 
                  backgroundColor: 'transparent',
                  color: colors.textMuted,
                }}
              >
                <QrCode className="w-4 h-4" />
                QR Code
              </TabsTrigger>
            </TabsList>

            {/* Short Link Tab */}
            <TabsContent value="shortlink" className="space-y-6">
              <Card 
                className="border transition-colors duration-300"
                style={{ backgroundColor: colors.card, borderColor: colors.border }}
              >
                <CardHeader>
                  <CardTitle className="font-serif">Create Short Link</CardTitle>
                  <CardDescription style={{ color: colors.textMuted }}>
                    Paste your long URL and get a shortened version instantly
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Paste your long URL here..."
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && generateShortLink()}
                      className="flex-1 transition-colors duration-300"
                      style={{ 
                        backgroundColor: colors.bg, 
                        borderColor: colors.border, 
                        color: colors.text,
                        '--placeholder-color': colors.textMuted
                      } as React.CSSProperties}
                    />
                    <Button 
                      onClick={generateShortLink}
                      className="font-medium transition-colors duration-300"
                      style={{ 
                        backgroundColor: colors.accent, 
                        borderColor: colors.accent,
                        color: 'white'
                      }}
                    >
                      <Link2 className="w-4 h-4 mr-2" />
                      Generate
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Short Links History */}
              {shortLinks.length > 0 && (
                <Card 
                  className="border transition-colors duration-300 animate-slide-up"
                  style={{ backgroundColor: colors.card, borderColor: colors.border }}
                >
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="font-serif flex items-center gap-2">
                        <History className="w-5 h-5" style={{ color: colors.accent }} />
                        Your Links
                      </CardTitle>
                      <CardDescription style={{ color: colors.textMuted }}>
                        {shortLinks.length} link{shortLinks.length !== 1 ? 's' : ''} generated
                      </CardDescription>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={clearHistory}
                      className="hover:bg-red-500/10"
                      style={{ color: colors.textMuted }}
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Clear
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {shortLinks.map((link) => (
                      <div 
                        key={link.id} 
                        className="flex items-center gap-3 p-4 rounded-lg border transition-colors"
                        style={{ 
                          backgroundColor: colors.bg, 
                          borderColor: colors.border 
                        }}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">
                            {window.location.origin}/{link.shortCode}
                          </p>
                          <p className="text-sm truncate" style={{ color: colors.textMuted }}>{link.originalUrl}</p>
                          <p className="text-xs mt-1" style={{ color: colors.textMuted2 }}>{formatDate(link.createdAt)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => copyToClipboard(link.shortCode, link.id)}
                            className="hover:bg-blue-500/10"
                            style={{ color: colors.textMuted }}
                          >
                            {copiedId === link.id ? (
                              <Check className="w-4 h-4 text-green-500" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => window.open(link.originalUrl, '_blank')}
                            className="hover:bg-blue-500/10"
                            style={{ color: colors.textMuted }}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteLink(link.id)}
                            className="hover:bg-red-500/10"
                            style={{ color: colors.textMuted }}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* QR Code Tab */}
            <TabsContent value="qrcode" className="space-y-6">
              <Card 
                className="border transition-colors duration-300"
                style={{ backgroundColor: colors.card, borderColor: colors.border }}
              >
                <CardHeader>
                  <CardTitle className="font-serif">Generate QR Code</CardTitle>
                  <CardDescription style={{ color: colors.textMuted }}>
                    Create a QR code with your logo in the center for branding
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Left Column - Inputs */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
                          URL or Text
                        </label>
                        <Input
                          placeholder="Enter URL for QR code..."
                          value={qrUrl}
                          onChange={(e) => setQrUrl(e.target.value)}
                          className="transition-colors duration-300"
                          style={{ 
                            backgroundColor: colors.bg, 
                            borderColor: colors.border, 
                            color: colors.text 
                          } as React.CSSProperties}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
                          Logo (Optional)
                        </label>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                        />
                        {!logo ? (
                          <button
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full p-6 border-2 border-dashed rounded-lg hover:bg-blue-500/5 transition-all duration-200 flex flex-col items-center gap-2"
                            style={{ borderColor: colors.border }}
                          >
                            <Upload className="w-8 h-8" style={{ color: colors.textMuted }} />
                            <span className="text-sm" style={{ color: colors.textMuted }}>Click to upload logo</span>
                            <span className="text-xs" style={{ color: colors.textMuted2 }}>PNG, JPG, SVG supported</span>
                          </button>
                        ) : (
                          <div 
                            className="relative p-4 rounded-lg border transition-colors"
                            style={{ backgroundColor: colors.bg, borderColor: colors.border }}
                          >
                            <div className="flex items-center justify-center gap-4">
                              <img 
                                src={logo} 
                                alt="Logo preview" 
                                className="w-16 h-16 object-contain"
                              />
                              <div className="flex flex-col gap-2">
                                <button
                                  onClick={removeLogo}
                                  className="px-3 py-1.5 text-sm rounded hover:bg-red-500/20 text-red-400 transition-colors"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Logo Type Options */}
                      {logo && (
                        <div>
                          <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
                            Logo Style
                          </label>
                          <div className="flex gap-2">
                            <button
                              onClick={() => setLogoType('none')}
                              className={`flex-1 p-3 rounded-lg border flex flex-col items-center gap-2 transition-all ${
                                logoType === 'none' ? 'border-blue-500 bg-blue-500/10' : ''
                              }`}
                              style={{ borderColor: logoType === 'none' ? colors.accent : colors.border }}
                            >
                              <Ban className="w-5 h-5" style={{ color: logoType === 'none' ? colors.accent : colors.textMuted }} />
                              <span className="text-xs" style={{ color: logoType === 'none' ? colors.accent : colors.textMuted }}>None</span>
                            </button>
                            <button
                              onClick={() => setLogoType('square')}
                              className={`flex-1 p-3 rounded-lg border flex flex-col items-center gap-2 transition-all ${
                                logoType === 'square' ? 'border-blue-500 bg-blue-500/10' : ''
                              }`}
                              style={{ borderColor: logoType === 'square' ? colors.accent : colors.border }}
                            >
                              <Square className="w-5 h-5" style={{ color: logoType === 'square' ? colors.accent : colors.textMuted }} />
                              <span className="text-xs" style={{ color: logoType === 'square' ? colors.accent : colors.textMuted }}>Square</span>
                            </button>
                            <button
                              onClick={() => setLogoType('circle')}
                              className={`flex-1 p-3 rounded-lg border flex flex-col items-center gap-2 transition-all ${
                                logoType === 'circle' ? 'border-blue-500 bg-blue-500/10' : ''
                              }`}
                              style={{ borderColor: logoType === 'circle' ? colors.accent : colors.border }}
                            >
                              <Circle className="w-5 h-5" style={{ color: logoType === 'circle' ? colors.accent : colors.textMuted }} />
                              <span className="text-xs" style={{ color: logoType === 'circle' ? colors.accent : colors.textMuted }}>Circle</span>
                            </button>
                          </div>
                        </div>
                      )}

                      <Button 
                        onClick={downloadQRCode}
                        disabled={!qrUrl.trim()}
                        className="w-full font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-300"
                        style={{ 
                          backgroundColor: colors.accent, 
                          borderColor: colors.accent,
                          color: 'white'
                        }}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download QR Code
                      </Button>
                    </div>

                    {/* Right Column - Preview */}
                    <div 
                      className="flex flex-col items-center justify-center p-6 rounded-lg border transition-colors"
                      style={{ backgroundColor: colors.bg, borderColor: colors.border }}
                    >
                      <label className="block text-sm font-medium mb-4" style={{ color: colors.text }}>
                        Preview
                      </label>
                      {qrUrl ? (
                        <div ref={qrRef} className="relative">
                          <QRCodeSVG
                            value={qrUrl}
                            size={200}
                            level="H"
                            includeMargin={true}
                            imageSettings={getImageSettings()}
                            bgColor={isDark ? '#000000' : '#ffffff'}
                            fgColor={isDark ? '#ffffff' : '#000000'}
                          />
                          {logoType === 'circle' && logo && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <img 
                                src={logo} 
                                alt="Logo overlay" 
                                className="rounded-full"
                                style={{ 
                                  width: 50, 
                                  height: 50, 
                                  objectFit: 'cover',
                                  opacity: 0.9,
                                }}
                              />
                            </div>
                          )}
                        </div>
                      ) : (
                        <div 
                          className="w-[200px] h-[200px] flex items-center justify-center border-2 border-dashed rounded-lg"
                          style={{ borderColor: colors.border }}
                        >
                          <div className="text-center">
                            <QrCode className="w-12 h-12 mx-auto mb-2" style={{ color: colors.border }} />
                            <span className="text-sm" style={{ color: colors.textMuted2 }}>Enter URL to preview</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* QR History */}
              {qrHistory.length > 0 && (
                <Card 
                  className="border transition-colors duration-300 animate-slide-up"
                  style={{ backgroundColor: colors.card, borderColor: colors.border }}
                >
                  <CardHeader>
                    <CardTitle className="font-serif flex items-center gap-2">
                      <History className="w-5 h-5" style={{ color: colors.accent }} />
                      Recent QR Codes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {qrHistory.map((qr) => (
                        <div 
                          key={qr.id}
                          className="p-3 rounded-lg border transition-colors cursor-pointer"
                          style={{ 
                            backgroundColor: colors.bg, 
                            borderColor: colors.border 
                          }}
                          onClick={() => {
                            setQrUrl(qr.url)
                            setLogo(qr.logo)
                            setLogoType(qr.logoType || 'square')
                          }}
                        >
                          <div 
                            className="w-full aspect-square mb-2 flex items-center justify-center rounded"
                            style={{ backgroundColor: isDark ? '#000' : '#fff' }}
                          >
                            <QRCodeSVG
                              value={qr.url}
                              size={80}
                              level="H"
                              imageSettings={qr.logo && qr.logoType !== 'none' ? {
                                src: qr.logo,
                                height: qr.logoType === 'circle' ? 18 : 20,
                                width: qr.logoType === 'circle' ? 18 : 20,
                                excavate: true,
                              } : undefined}
                              bgColor={isDark ? '#000000' : '#ffffff'}
                              fgColor={isDark ? '#ffffff' : '#000000'}
                            />
                          </div>
                          <p className="text-xs truncate" style={{ color: colors.textMuted }}>{qr.url}</p>
                          <p className="text-xs" style={{ color: colors.textMuted2 }}>{formatDate(qr.createdAt)}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>

          {/* Features Section */}
          <div className="mt-16 grid sm:grid-cols-3 gap-6">
            <div 
              className="p-6 rounded-xl border text-center transition-colors hover:border-blue-500/30"
              style={{ backgroundColor: colors.card, borderColor: colors.border }}
            >
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 transition-colors"
                style={{ backgroundColor: `${colors.accent}15` }}
              >
                <Link2 className="w-6 h-6" style={{ color: colors.accent }} />
              </div>
              <h3 className="text-lg font-semibold mb-2">Short Links</h3>
              <p className="text-sm" style={{ color: colors.textMuted }}>Generate compact, shareable URLs that are easy to remember and type</p>
            </div>
            <div 
              className="p-6 rounded-xl border text-center transition-colors hover:border-blue-500/30"
              style={{ backgroundColor: colors.card, borderColor: colors.border }}
            >
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 transition-colors"
                style={{ backgroundColor: `${colors.accent}15` }}
              >
                <QrCode className="w-6 h-6" style={{ color: colors.accent }} />
              </div>
              <h3 className="text-lg font-semibold mb-2">QR Codes</h3>
              <p className="text-sm" style={{ color: colors.textMuted }}>Create scannable QR codes with custom logos for professional branding</p>
            </div>
            <div 
              className="p-6 rounded-xl border text-center transition-colors hover:border-blue-500/30"
              style={{ backgroundColor: colors.card, borderColor: colors.border }}
            >
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 transition-colors"
                style={{ backgroundColor: `${colors.accent}15` }}
              >
                <History className="w-6 h-6" style={{ color: colors.accent }} />
              </div>
              <h3 className="text-lg font-semibold mb-2">History</h3>
              <p className="text-sm" style={{ color: colors.textMuted }}>All your generated links and QR codes are saved locally for easy access</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer 
        className="border-t transition-colors duration-300"
        style={{ borderColor: colors.border, backgroundColor: colors.bg }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" style={{ color: colors.accent }} />
              <span className="font-semibold">ShortLink & QR</span>
            </div>
            <p className="text-sm" style={{ color: colors.textMuted }}>
              © 2026 ShortLink & QR Generator. Made with ❤️
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App

