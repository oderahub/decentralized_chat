"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { X, Plus } from "lucide-react"

interface CreateGroupModalProps {
  open: boolean
  onClose: () => void
  onCreateGroup: (groupName: string, members: string[]) => void
}

export function CreateGroupModal({ open, onClose, onCreateGroup }: CreateGroupModalProps) {
  const [groupName, setGroupName] = useState("")
  const [memberInput, setMemberInput] = useState("")
  const [members, setMembers] = useState<string[]>([])

  const handleAddMember = () => {
    const username = memberInput.trim()
    if (username && !members.includes(username)) {
      setMembers([...members, username])
      setMemberInput("")
    }
  }

  const handleRemoveMember = (username: string) => {
    setMembers(members.filter((m) => m !== username))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (groupName.trim() && members.length > 0) {
      onCreateGroup(groupName.trim(), members)
      setGroupName("")
      setMembers([])
      setMemberInput("")
      onClose()
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleAddMember()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Group Chat</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="groupName">Group Name</Label>
            <Input
              id="groupName"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Enter group name"
              maxLength={50}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="members">Add Members</Label>
            <div className="flex space-x-2">
              <Input
                id="members"
                value={memberInput}
                onChange={(e) => setMemberInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter username (e.g., alice.os)"
              />
              <Button type="button" onClick={handleAddMember} disabled={!memberInput.trim()}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {members.length > 0 && (
            <div className="space-y-2">
              <Label>Members ({members.length})</Label>
              <div className="flex flex-wrap gap-2">
                {members.map((member) => (
                  <Badge key={member} variant="secondary" className="flex items-center space-x-1">
                    <span>{member}</span>
                    <button type="button" onClick={() => handleRemoveMember(member)} className="ml-1">
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Cancel
            </Button>
            <Button type="submit" disabled={!groupName.trim() || members.length === 0} className="flex-1">
              Create Group
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
