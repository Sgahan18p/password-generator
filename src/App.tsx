import { useEffect, useState, useRef } from 'react'
import './App.css'

function App() {
  const [length, setLength] = useState<number>(12)
  const [password, setPassword] = useState<string>('')
  const [includeNumbers, setIncludeNumbers] = useState<boolean>(true)
  const [includeCharacters, setIncludeCharacters] = useState<boolean>(true)
  const [includeUppercase, setIncludeUppercase] = useState<boolean>(true)
  const [includeLowercase, setIncludeLowercase] = useState<boolean>(true)
  const [copied, setCopied] = useState<boolean>(false)
  const [strength, setStrength] = useState<string>('Medium')
  const passwordRef = useRef<HTMLInputElement>(null)

  const generatepassword = (): void => {
    let chars = '';

    if (includeLowercase) chars += 'abcdefghijklmnopqrstuvwxyz';
    if (includeUppercase) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (includeNumbers) chars += '0123456789';
    if (includeCharacters) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';

    // Ensure at least basic characters if nothing is selected
    if (chars === '') {
      chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    }

    let password = Array.from({ length: length }, () =>
      chars[Math.floor(Math.random() * chars.length)]
    ).join('');

    setPassword(password);
    calculateStrength(password);
  }

  const calculateStrength = (pass: string): void => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (pass.length >= 12) score++;
    if (/[a-z]/.test(pass)) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score < 3) setStrength('Weak');
    else if (score < 5) setStrength('Medium');
    else setStrength('Strong');
  }

  const copyToClipboard = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      passwordRef.current?.select();
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  }

  const getStrengthColor = (): string => {
    switch (strength) {
      case 'Weak': return 'text-red-400';
      case 'Medium': return 'text-yellow-400';
      case 'Strong': return 'text-green-400';
      default: return 'text-gray-400';
    }
  }

  const getStrengthBars = () => {
    const bars = [];
    const activeCount = strength === 'Weak' ? 1 : strength === 'Medium' ? 2 : 3;

    for (let i = 0; i < 3; i++) {
      bars.push(
        <div
          key={i}
          className={`h-1 w-full rounded ${i < activeCount
              ? strength === 'Weak' ? 'bg-red-400'
                : strength === 'Medium' ? 'bg-yellow-400'
                  : 'bg-green-400'
              : 'bg-gray-600'
            }`}
        />
      );
    }
    return bars;
  }

  // Generate password on component mount and when dependencies change
  useEffect(() => {
    generatepassword();
  }, [length, includeNumbers, includeCharacters, includeUppercase, includeLowercase]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 w-full max-w-lg border border-gray-700">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className='text-4xl font-bold text-white mb-2'>
            Password Generator
          </h1>
          <p className="text-gray-400 text-sm">
            Create secure passwords with customizable options
          </p>
        </div>

        {/* Password Display */}
        <div className="mb-6">
          <div className="relative">
            <input
              ref={passwordRef}
              type="text"
              placeholder='Click generate to create password'
              value={password}
              readOnly
              className='w-full px-4 py-4 pr-20 text-gray-800 bg-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm border-2 border-transparent'
            />
            <button
              onClick={copyToClipboard}
              className={`absolute right-2 top-1/2 transform -translate-y-1/2 px-4 py-2 rounded-md transition-all duration-200 font-medium ${copied
                  ? 'bg-green-600 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
            >
              {copied ? '✓ Copied!' : 'Copy'}
            </button>
          </div>

          {/* Password Strength */}
          {password && (
            <div className="mt-3 flex items-center justify-between">
              <div className="flex gap-1 flex-1 mr-3">
                {getStrengthBars()}
              </div>
              <span className={`text-sm font-medium ${getStrengthColor()}`}>
                {strength}
              </span>
            </div>
          )}
        </div>

        {/* Length Slider */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-3">
            <label className="text-gray-300 font-medium">Password Length</label>
            <span className="text-blue-400 font-bold text-lg bg-blue-900/30 px-3 py-1 rounded-full">
              {length}
            </span>
          </div>
          <input
            type="range"
            min="6"
            max="64"
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full h-3 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>6</span>
            <span>64</span>
          </div>
        </div>

        {/* Options */}
        <div className="space-y-4 mb-8">
          <h3 className="text-white font-medium mb-3">Include:</h3>

          {[
            { id: 'lowercase', label: 'Lowercase (a-z)', state: includeLowercase, setState: setIncludeLowercase },
            { id: 'uppercase', label: 'Uppercase (A-Z)', state: includeUppercase, setState: setIncludeUppercase },
            { id: 'numbers', label: 'Numbers (0-9)', state: includeNumbers, setState: setIncludeNumbers },
            { id: 'characters', label: 'Special Characters (!@#$%^&*)', state: includeCharacters, setState: setIncludeCharacters }
          ].map((option) => (
            <div key={option.id} className="flex items-center group">
              <div className="relative">
                <input
                  type="checkbox"
                  id={option.id}
                  checked={option.state}
                  onChange={(e) => option.setState(e.target.checked)}
                  className="w-5 h-5 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
                />
              </div>
              <label
                htmlFor={option.id}
                className="ml-3 text-gray-300 cursor-pointer group-hover:text-white transition-colors font-medium"
              >
                {option.label}
              </label>
            </div>
          ))}
        </div>

        {/* Generate Button */}
        <button
          onClick={generatepassword}
          className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-4 px-6 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800"
        >
          🔄 Generate New Password
        </button>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-gray-500 text-xs">
            Always use unique passwords for different accounts
          </p>
        </div>
      </div>
    </div>
  )
}

export default App
