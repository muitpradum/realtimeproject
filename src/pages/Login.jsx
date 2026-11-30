import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

function Login() {
    const [logindata, setLogin] = useState({
        username: '',
        password: ''
    })

    const handleLogin = (e) => {
        const { name, value } = e.target;
        setLogin((prevData) => ({
            ...prevData,
            [name]:value
        }))
    }
    const handleSubmit = async(e) => {
        e.preventDefault();

        try{
            const response= await axios.post
            ('http://localhost:8000/login',logindata)

            const {success,message} = response.data;
            if(success){
                console.log('Login Successfully')
            }
            else{
                console.log(message)
            }
        
        }catch(error){
            console.log("Login error",error)
        }
        setLogin({
            username:'',
            password:''
        })
    }
    return (
        <div>
            <h1>Login Page</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <input type='text'
                        name='username'
                        placeholder='Enter user username'
                        onChange={handleLogin}
                        value={logindata.username}
                        required
                    />
                </div>
                <div>
                    <input type='password'
                        name='password'
                        placeholder='Enter user password'
                        onChange={handleLogin}
                        value={logindata.password}
                        required
                    />
                </div>
                <div>
                    <button type='submit'>Login </button>
                </div>
                <div>
                    <p>
                        Not registered yet?
                        <Link to='/register'>Register</Link>
                    </p>
                </div>

            </form>
        </div>
    )
}

export default Login