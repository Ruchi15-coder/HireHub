import { useParams } from "react-router-dom"
import { useState,useEffect } from "react"
import axios from "axios"

function UserProfile(){

    const {id}=useParams()

    const [user,setUser]=useState(null)

    useEffect(()=>{

        fetchUser()

    },[id])

    const fetchUser=async()=>{

        try{

            const response=await axios.get(

                `http://127.0.0.1:8000/api/users/${id}/`

            )

            setUser(response.data)

        }

        catch(error){

            console.log(error)

        }

    }

    if(!user){

        return <h2>Loading...</h2>

    }

    return(

        <div>

            User Profile

        </div>

    )

}

export default UserProfile