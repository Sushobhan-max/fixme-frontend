import LoginComponent from '@/components/screens/LoginComponent'
import { Suspense } from 'react'

const page = () => {
    return (
        <Suspense fallback={null}>
            <LoginComponent />
        </Suspense>
    )
}

export default page