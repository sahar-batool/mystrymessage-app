'use client'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useDebounceValue } from 'usehooks-ts'
import { useToast } from "@/components/ui/use-toast"
import { useRouter } from "next/navigation"
import { signUpSchema } from "@/schemas/signUpSchema"
import axios, {AxiosError} from "axios"
import { ApiResponse } from "@/types/ApiResponse"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"


const Page =() =>{
  const [username, setUsername] = useState('')
  const [usernameMessage, setUsernameMessage] = useState('')
  const [isCheckingUsername, setIsCheckingUserName] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const debounced= useDebounceValue(setUsername, 300)
  const { toast } = useToast()
  const router = useRouter()

  //zod implementation
  const form = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues:{
      username: "",
      email: "",
      password: ""
    }
  })

  useEffect(() =>{
    const checkUsernameUniqueness = async() =>{
      if(username){
        setIsCheckingUserName(true)
        setUsernameMessage('')
        try {
          const response = await axios.get(`/api/check-username-unique?username=${username}`)
          setUsernameMessage(response.data.username)
        } catch (error) {
          const axiosError = error as AxiosError<ApiResponse>;
          setUsernameMessage(
            axiosError.response?.data.message ?? "error checking username"
          )
        }finally{
          setIsCheckingUserName(false)
        }

    }
  }
  checkUsernameUniqueness()
  }, [username])
  const onSubmit = async(data: z.infer<typeof signUpSchema>)=>{
    setIsSubmitting(true)
    try {
      const response = await axios.post<ApiResponse>('/api/sign-up', data)
      toast({
        title: "success",
        description: response.data.message
      })
      router.replace(`/verify/${username}`)
      setIsSubmitting(false)
    } catch (error) {
      console.error('Error in signup of user', error)
      const axiosError = error as AxiosError<ApiResponse>;
      let errorMessage = axiosError.response?.data.message
      toast({
        title: "signUp failed",
        description: errorMessage,
        varient: "destructive"
      })
      setIsSubmitting(false)
         
      
    }

  }
  return(
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-6">Join Mystry Message</h1>
          <p className="mb-4">Sign up to start your anonymous adventure</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField control={form.control} name= "username" render={({field}) =>(
              <FormItem>
                <FormLabel>Username</FormLabel>
                <FormControl>
                  <input placeholder="username" {...field}
                  onChange={(e)=>{
                    field.onChange(e)
                    debounced(e.target.value)
                  }} />
                </FormControl>
                {isCheckingUsername && <Loader2
                className="animate-spin"
                />}
                <p className={`text-sm ${usernameMessage === "Username is unique" ? 'text-green-500' : 'text-red-500'}`}>
                    test{usernameMessage}
                </p>
                
              </FormItem>
              
            )}>
            </FormField>

            <FormField control={form.control} name= "email" render={({field}) =>(
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <input placeholder="email" {...field}
                  />
                </FormControl>
                
              </FormItem>
              
            )}>
            </FormField>

            <FormField control={form.control} name= "password" render={({field}) =>(
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <input type="password" placeholder="password" {...field}
                  />
                </FormControl>
                
              </FormItem>
              
            )}>
            </FormField>
          <Button type= "submit" disabled={isSubmitting}>
            {
              isSubmitting ? (
                <>
                <Loader2 className="mr-2 h-4 animate-spin"/>
                Please wait
                </>
              ) : ('SignUp')
            }
          </Button>
           
          </form>
        </Form>


      </div>
    </div>
  )
}

export default Page;