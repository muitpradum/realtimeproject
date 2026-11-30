import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

function Register() {
  const [registerdata, setregisterData] = useState({
    username: '',
    password: ''
  })
  const handleRegister =async (e) => {
      e.preventDefault();

        try{
            const response= await axios.post
            ('http://localhost:8000/register',registerdata);
            console.log("Successfully register",response.data)
        }catch(error){
            console.log("Register error",error)
        }
        setregisterData({
            username:'',
            password:''
        })
  }
  const handleRegisterchange = (e) => {
    const { name, value } = e.target;
    setregisterData((prevData) => ({
      ...prevData,
      [name]: value,
    }))
  }

  return (
    <div>
      <h1>Register</h1>
      <form onSubmit={handleRegister}>
        <div>
          <input type='text'
            name='username'
            placeholder='Enter user username'
            onChange={handleRegisterchange}
            value={registerdata.username}
            required
          />
        </div>
        <div>
          <input type='password'
            name='password'
            placeholder='Enter user password'
            onChange={handleRegisterchange}
            value={registerdata.password}
            required
          />
        </div>
        <div>
          <button type='submit'>Register </button>
        </div>
        <div>
          <p>
            Already Register?
            <Link to='/login'>Login</Link>
          </p>
        </div>

      </form>
    </div>
  )
}

export default Register