'use client'

import type React from 'react'

import { useState } from 'react'
import { useAccount } from 'wagmi'
import { Formik, Form, Field, ErrorMessage } from 'formik'
import * as Yup from 'yup'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Collapse } from '@mui/material'
import { Upload, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import { IPFSService } from '@/lib/ipfs'
import { useUserRegistry } from '@/hooks/use-user-registry'
import { useToast } from '@/components/toast-provider'

interface UserRegistrationModalProps {
  open: boolean
  onClose: () => void
}

interface FormValues {
  username: string
  avatar: File | null
}

const validationSchema = Yup.object({
  username: Yup.string()
    .required('Username is required')
    .max(32, 'Username must be 32 characters or less')
    .matches(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  avatar: Yup.mixed().required('Avatar is required')
})

export function UserRegistrationModal({ open, onClose }: UserRegistrationModalProps) {
  const { address } = useAccount()
  const router = require('next/navigation').useRouter()
  const [ipfsHash, setIpfsHash] = useState('')
  const [uploadingToIPFS, setUploadingToIPFS] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const [checkingUsername, setCheckingUsername] = useState(false)
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null)

  const { registerUser, checkUsernameAvailability, isRegistering } = useUserRegistry()
  const { showToast } = useToast()

  const handleUsernameCheck = async (username: string) => {
    if (!username || username.length === 0) {
      setUsernameAvailable(null)
      return
    }

    setCheckingUsername(true)
    try {
      const available = await checkUsernameAvailability(username)
      setUsernameAvailable(available)
    } catch (error) {
      console.error('Error checking username:', error)
      setUsernameAvailable(null)
      showToast({
        type: 'error',
        message: 'Failed to check username availability'
      })
    } finally {
      setCheckingUsername(false)
    }
  }

  const handleAvatarUpload = async (
    file: File,
    setFieldValue: (field: string, value: any) => void
  ) => {
    setUploadingToIPFS(true)
    setErrors([])

    try {
      const hash = await IPFSService.uploadFile(file)
      setIpfsHash(hash)
      setFieldValue('avatar', file)
      showToast({
        type: 'success',
        message: 'Avatar uploaded to IPFS successfully!'
      })
    } catch (error: any) {
      console.error('IPFS upload error:', error)
      const errorMessage = 'Failed to upload avatar to IPFS. Please try again.'
      setErrors([errorMessage])
      showToast({
        type: 'error',
        message: errorMessage
      })
    } finally {
      setUploadingToIPFS(false)
    }
  }

  const handleSubmit = async (values: FormValues) => {
    if (!address || !ipfsHash) return

    setErrors([])

    try {
      // Final username availability check
      const available = await checkUsernameAvailability(values.username)
      if (!available) {
        const errorMessage = 'Username is no longer available. Please choose another.'
        setErrors([errorMessage])
        showToast({
          type: 'error',
          message: errorMessage
        })
        return
      }

      // Register user on contract and wait for mining
      const tx = await registerUser(values.username, ipfsHash)
      if (tx?.hash) {
        // Wait for transaction to be mined
        const publicClient = require('wagmi').usePublicClient()
        await publicClient.waitForTransactionReceipt({ hash: tx.hash })
      }

      // Refetch profile
      const { getUserProfile } = await import('@/hooks/use-user-registry')
      const profile = await getUserProfile(address)
      if (!profile || !profile.username || !profile.avatarCID) {
        showToast({
          type: 'warning',
          title: 'Profile not found',
          message: 'Your profile was not found on-chain. Please refresh or try again.'
        })
      } else {
        showToast({
          type: 'success',
          title: 'Registration successful!',
          message: `Welcome to OnChain Chat, ${profile.username}!`
        })
      }

      // Success - close modal and redirect to chat
      onClose()
      router.push('/chat')
    } catch (error: any) {
      console.error('Registration error:', error)
      setErrors([error.message])
      showToast({
        type: 'error',
        title: 'Registration failed',
        message: error.message
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Your Profile</DialogTitle>
          <DialogDescription id="profile-desc">
            Register your username and upload an avatar to get started.
          </DialogDescription>
        </DialogHeader>

        <Formik
          initialValues={{ username: '', avatar: null }}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ values, setFieldValue, isValid, errors: formErrors }) => (
            <Form className="space-y-6" aria-describedby="profile-desc">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <div className="relative">
                  <Field name="username">
                    {({ field }: any) => (
                      <Input
                        {...field}
                        id="username"
                        placeholder="Enter username"
                        maxLength={32}
                        className="pr-12"
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                          field.onChange(e)
                          // Debounced username check
                          setTimeout(() => handleUsernameCheck(e.target.value), 500)
                        }}
                      />
                    )}
                  </Field>
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                    .os
                  </span>

                  {checkingUsername && (
                    <div className="absolute right-16 top-1/2 -translate-y-1/2">
                      <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                    </div>
                  )}
                  {!checkingUsername && usernameAvailable === true && values.username && (
                    <div className="absolute right-16 top-1/2 -translate-y-1/2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    </div>
                  )}
                  {!checkingUsername && usernameAvailable === false && values.username && (
                    <div className="absolute right-16 top-1/2 -translate-y-1/2">
                      <AlertCircle className="w-4 h-4 text-destructive" />
                    </div>
                  )}
                </div>

                <p className="text-xs text-muted-foreground">
                  Maximum 32 characters. ".os" will be added automatically.
                </p>
                <ErrorMessage name="username" component="p" className="text-xs text-destructive" />

                {usernameAvailable === false && (
                  <p className="text-xs text-destructive">Username is not available</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="avatar">Avatar</Label>
                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center relative">
                  {values.avatar ? (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">{values.avatar.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Size: {(values.avatar.size / 1024).toFixed(1)} KB
                      </p>
                      {ipfsHash && <p className="text-xs text-green-600">✓ Uploaded to IPFS</p>}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Upload className="w-8 h-8 text-muted-foreground mx-auto" />
                      <p className="text-sm text-muted-foreground">Click to upload avatar image</p>
                    </div>
                  )}

                  {uploadingToIPFS && (
                    <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm">Uploading to IPFS...</span>
                      </div>
                    </div>
                  )}

                  <input
                    id="avatar"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        handleAvatarUpload(file, setFieldValue)
                      }
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    disabled={uploadingToIPFS}
                  />
                </div>
                <ErrorMessage name="avatar" component="p" className="text-xs text-destructive" />
              </div>

              {ipfsHash && (
                <div className="space-y-2">
                  <Label>IPFS Hash</Label>
                  <Input value={ipfsHash} disabled className="bg-muted font-mono text-xs" />
                  <p className="text-xs text-muted-foreground">
                    Your avatar is stored on IPFS at: {IPFSService.getIPFSUrl(ipfsHash)}
                  </p>
                </div>
              )}

              <Collapse in={errors.length > 0}>
                <Alert variant="destructive">
                  <AlertDescription>
                    {errors.map((error, index) => (
                      <div key={index}>{error}</div>
                    ))}
                  </AlertDescription>
                </Alert>
              </Collapse>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="flex-1 bg-transparent"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={
                    !isValid ||
                    !ipfsHash ||
                    usernameAvailable === false ||
                    isRegistering ||
                    uploadingToIPFS
                  }
                  className="flex-1"
                >
                  {isRegistering ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Registering...
                    </>
                  ) : (
                    'Register'
                  )}
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  )
}
