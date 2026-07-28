import { useParams } from "react-router-dom"
import { useState,useEffect } from "react"
import api from "../api"

function UserProfile(){

    const {id}=useParams()

    const [user,setUser]=useState(null)

    useEffect(()=>{

        fetchUser()

    },[id])

    const fetchUser=async()=>{

        try{

            const response=await api.get(

                `/api/users/${id}/`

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